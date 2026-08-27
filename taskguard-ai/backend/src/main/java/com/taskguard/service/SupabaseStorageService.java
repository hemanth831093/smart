package com.taskguard.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class SupabaseStorageService {

    private final ObjectMapper objectMapper;

    @Value("${app.supabase.url}")
    private String supabaseUrl;

    @Value("${app.supabase.service-key}")
    private String serviceKey;

    @Value("${app.supabase.storage-bucket}")
    private String bucket;

    private static final int SIGNED_URL_EXPIRY_MINUTES = 60;

    public String uploadFile(byte[] data, String mimeType, String taskId) {
        try {
            String cleanUrl = getCleanSupabaseUrl();
            String cleanKey = getCleanServiceKey();
            String cleanBucket = bucket.trim().replaceAll("^\"|\"$", "");

            String fileName = taskId + "/" + UUID.randomUUID() + getExtension(mimeType);
            String url = cleanUrl + "/storage/v1/object/" + cleanBucket + "/" + fileName;
            log.info("Uploading proof to Supabase storage URL: {}", url);

            HttpClient client = HttpClient.newBuilder()
                    .version(HttpClient.Version.HTTP_1_1)
                    .connectTimeout(Duration.ofSeconds(30))
                    .build();

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Authorization", "Bearer " + cleanKey)
                    .header("Content-Type", mimeType)
                    .timeout(Duration.ofSeconds(30))
                    .PUT(HttpRequest.BodyPublishers.ofByteArray(data))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.error("Supabase upload failed: {} - {}", response.statusCode(), response.body());
                throw new RuntimeException("Failed to upload file to storage: HTTP " + response.statusCode() + " - " + response.body());
            }

            return fileName;
        } catch (Exception e) {
            log.error("Supabase upload error", e);
            throw new RuntimeException("Failed to upload file to storage: " + e.getMessage());
        }
    }

    public String getSignedUrl(String filePath) {
        try {
            String cleanUrl = getCleanSupabaseUrl();
            String cleanKey = getCleanServiceKey();
            String cleanBucket = bucket.trim().replaceAll("^\"|\"$", "");

            String url = cleanUrl + "/storage/v1/object/sign/" + cleanBucket + "/" + filePath;

            String body = objectMapper.writeValueAsString(
                    java.util.Map.of("expiresIn", SIGNED_URL_EXPIRY_MINUTES * 60)
            );

            HttpClient client = HttpClient.newBuilder()
                    .version(HttpClient.Version.HTTP_1_1)
                    .connectTimeout(Duration.ofSeconds(30))
                    .build();

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Authorization", "Bearer " + cleanKey)
                    .header("Content-Type", "application/json")
                    .timeout(Duration.ofSeconds(30))
                    .POST(HttpRequest.BodyPublishers.ofString(body))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() != 200) {
                log.error("Supabase signed URL failed: {} - {}", response.statusCode(), response.body());
                throw new RuntimeException("Failed to generate signed URL");
            }

            JsonNode json = objectMapper.readTree(response.body());
            String signedPath = json.get("signedURL").asText();

            return cleanUrl + "/storage/v1/object/sign/" + signedPath;
        } catch (Exception e) {
            log.error("Supabase signed URL error", e);
            throw new RuntimeException("Failed to generate signed URL: " + e.getMessage());
        }
    }

    public void deleteFile(String filePath) {
        try {
            String cleanUrl = getCleanSupabaseUrl();
            String cleanKey = getCleanServiceKey();
            String cleanBucket = bucket.trim().replaceAll("^\"|\"$", "");

            String url = cleanUrl + "/storage/v1/object/" + cleanBucket + "/" + filePath;

            HttpClient client = HttpClient.newBuilder()
                    .version(HttpClient.Version.HTTP_1_1)
                    .connectTimeout(Duration.ofSeconds(30))
                    .build();

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Authorization", "Bearer " + cleanKey)
                    .timeout(Duration.ofSeconds(30))
                    .DELETE()
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() < 200 || response.statusCode() >= 300) {
                log.warn("Supabase delete returned {} for file {}", response.statusCode(), filePath);
            }
        } catch (Exception e) {
            log.warn("Failed to delete file from Supabase Storage: {}", filePath, e);
        }
    }

    private String getCleanSupabaseUrl() {
        if (supabaseUrl == null) return "";
        String cleaned = supabaseUrl.trim().replaceAll("^\"|\"$", "").replaceAll("/+$", "");
        if (!cleaned.startsWith("http://") && !cleaned.startsWith("https://")) {
            cleaned = "https://" + cleaned;
        }
        return cleaned;
    }

    private String getCleanServiceKey() {
        if (serviceKey == null) return "";
        return serviceKey.trim().replaceAll("^\"|\"$", "");
    }

    private String getExtension(String mimeType) {
        return switch (mimeType) {
            case "image/jpeg" -> ".jpg";
            case "image/png" -> ".png";
            default -> ".jpg";
        };
    }
}
