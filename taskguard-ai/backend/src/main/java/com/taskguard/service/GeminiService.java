package com.taskguard.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.taskguard.config.GeminiConfig;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.Base64;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiService {

    private final GeminiConfig geminiConfig;
    private final ObjectMapper objectMapper;

    public GeminiResponse verifyImage(byte[] imageBytes, String mimeType, String taskTitle, String taskDescription) {
        String apiKey = geminiConfig.getApiKey();
        if (apiKey == null || apiKey.isBlank() || "your-gemini-api-key".equals(apiKey)) {
            log.error("GEMINI_API_KEY is not configured. Set the GEMINI_API_KEY environment variable.");
            throw new IllegalStateException(
                "GEMINI_API_KEY is not configured. " +
                "Please set the GEMINI_API_KEY environment variable in your .env file " +
                "or application.yml to enable AI verification."
            );
        }

        String base64Image = Base64.getEncoder().encodeToString(imageBytes);

        String prompt = buildPrompt(taskTitle, taskDescription);

        try {
            String requestBody = buildRequestBody(prompt, base64Image, mimeType);
            String url = geminiConfig.getApiUrl() + "?key=" + apiKey;

            HttpClient client = HttpClient.newBuilder()
                    .version(HttpClient.Version.HTTP_1_1)
                    .connectTimeout(Duration.ofSeconds(30))
                    .build();

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(60))
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                log.error("Gemini API error: {} - {}", response.statusCode(), response.body());
                return new GeminiResponse(false, 0.0, "AI verification service unavailable");
            }

            return parseResponse(response.body());
        } catch (Exception e) {
            log.error("Gemini API call failed", e);
            return new GeminiResponse(false, 0.0, "Verification failed: " + e.getMessage());
        }
    }

    private String buildPrompt(String taskTitle, String taskDescription) {
        StringBuilder prompt = new StringBuilder();
        prompt.append("You are a task verification assistant. ");
        prompt.append("Determine if the uploaded image is valid proof for completing the following task. ");
        prompt.append("Task: \"").append(taskTitle).append("\". ");
        if (taskDescription != null && !taskDescription.isBlank()) {
            prompt.append("Description: \"").append(taskDescription).append("\". ");
        }
        prompt.append("Respond with ONLY valid JSON in this exact format (no markdown, no code blocks): ");
        prompt.append("{\"verified\": true/false, \"confidence\": 0.0-1.0, \"reason\": \"explanation\"}");
        return prompt.toString();
    }

    private String buildRequestBody(String prompt, String base64Image, String mimeType) throws Exception {
        ObjectNode root = (ObjectNode) objectMapper.readTree(
                "{\"contents\":[{\"parts\":[{\"text\":\"\"},{\"inline_data\":{\"mime_type\":\"\",\"data\":\"\"}}]}]}"
        );

        ArrayNode contents = (ArrayNode) root.get("contents");
        ObjectNode content = (ObjectNode) contents.get(0);
        ArrayNode parts = (ArrayNode) content.get("parts");

        ObjectNode textPart = (ObjectNode) parts.get(0);
        textPart.put("text", prompt);

        ObjectNode inlineData = (ObjectNode) parts.get(1).get("inline_data");
        inlineData.put("mime_type", mimeType);
        inlineData.put("data", base64Image);

        return objectMapper.writeValueAsString(root);
    }

    private GeminiResponse parseResponse(String responseBody) {
        try {
            JsonNode root = objectMapper.readTree(responseBody);
            String text = root.get("candidates")
                    .get(0)
                    .get("content")
                    .get("parts")
                    .get(0)
                    .get("text")
                    .asText();

            String cleaned = text.replaceAll("```json\\s*", "").replaceAll("```\\s*", "").trim();

            JsonNode result = objectMapper.readTree(cleaned);

            boolean verified = result.get("verified").asBoolean();
            double confidence = result.get("confidence").asDouble();
            String reason = result.get("reason").asText();

            return new GeminiResponse(verified, confidence, reason);
        } catch (Exception e) {
            log.error("Failed to parse Gemini response", e);
            return new GeminiResponse(false, 0.0, "Failed to parse verification result");
        }
    }

    public record GeminiResponse(boolean verified, double confidence, String reason) {}
}
