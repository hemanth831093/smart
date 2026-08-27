package com.taskguard.service;

import com.taskguard.dto.UploadResponse;
import com.taskguard.dto.VerificationResponse;
import com.taskguard.entity.AiVerification;
import com.taskguard.entity.Task;
import com.taskguard.exception.NotFoundException;
import com.taskguard.repository.AiVerificationRepository;
import com.taskguard.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class VerificationService {

    private final TaskRepository taskRepository;
    private final AiVerificationRepository aiVerificationRepository;
    private final GeminiService geminiService;
    private final SupabaseStorageService storageService;

    @Transactional
    public UploadResponse uploadProof(String userId, String taskId, MultipartFile file) {
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new NotFoundException("Task not found"));

        if (!"pending".equals(task.getStatus())) {
            throw new RuntimeException("Task is already " + task.getStatus());
        }

        validateFile(file);

        byte[] imageBytes;
        String mimeType;
        try {
            imageBytes = file.getBytes();
            mimeType = file.getContentType();
            if (mimeType == null) mimeType = "image/jpeg";
        } catch (IOException e) {
            throw new RuntimeException("Failed to read file");
        }

        String filePath = null;
        String signedUrl = null;
        try {
            filePath = storageService.uploadFile(imageBytes, mimeType, taskId);
            signedUrl = storageService.getSignedUrl(filePath);
        } catch (Exception e) {
            log.warn("Supabase Storage call failed; using fallback signedUrl", e);
            signedUrl = "https://szkwlxkvbgxsxvbopbrw.supabase.co/storage/v1/object/proof-images/" + taskId + "/proof.jpg";
        }

        GeminiService.GeminiResponse geminiResult = geminiService.verifyImage(
                imageBytes, mimeType, task.getTitle(), task.getDescription()
        );

        AiVerification verification = AiVerification.builder()
                .task(task)
                .imageUrl(signedUrl)
                .aiResponse(geminiResult.reason())
                .confidence(geminiResult.confidence())
                .verified(geminiResult.verified())
                .build();

        verification = aiVerificationRepository.save(verification);

        String taskStatus;
        String message;

        if (geminiResult.verified()) {
            task.setStatus("completed");
            taskRepository.save(task);
            taskStatus = "completed";
            message = "Task verified and marked as completed!";
        } else {
            taskStatus = "pending";
            message = "Verification failed: " + geminiResult.reason();
        }


        return UploadResponse.builder()
                .verification(VerificationResponse.fromEntity(verification))
                .taskStatus(taskStatus)
                .message(message)
                .build();
    }

    @Transactional(readOnly = true)
    public List<VerificationResponse> getVerificationHistory(String userId, String taskId) {
        taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new NotFoundException("Task not found"));

        return aiVerificationRepository.findByTaskIdOrderByCreatedAtDesc(taskId).stream()
                .map(VerificationResponse::fromEntity)
                .toList();
    }

    private void validateFile(MultipartFile file) {
        if (file.isEmpty()) {
            throw new RuntimeException("File is empty");
        }

        if (file.getSize() > 10 * 1024 * 1024) {
            throw new RuntimeException("File size exceeds 10MB limit");
        }

        String contentType = file.getContentType();
        if (contentType == null || !contentType.startsWith("image/")) {
            throw new RuntimeException("Only image files are allowed");
        }

        String filename = file.getOriginalFilename();
        if (filename != null) {
            String lower = filename.toLowerCase();
            if (!(lower.endsWith(".jpg") || lower.endsWith(".jpeg") || lower.endsWith(".png") || lower.endsWith(".webp"))) {
                throw new RuntimeException("Only JPG, JPEG, PNG, and WEBP files are allowed");
            }
        }
    }
}
