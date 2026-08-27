package com.taskguard.dto;

import com.taskguard.entity.AiVerification;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class VerificationResponse {
    private String id;
    private String taskId;
    private String taskTitle;
    private String imageUrl;
    private String aiResponse;
    private Double confidence;
    private Boolean verified;
    private LocalDateTime createdAt;

    public static VerificationResponse fromEntity(AiVerification verification) {
        return VerificationResponse.builder()
                .id(verification.getId())
                .taskId(verification.getTask().getId())
                .taskTitle(verification.getTask().getTitle())
                .imageUrl(verification.getImageUrl())
                .aiResponse(verification.getAiResponse())
                .confidence(verification.getConfidence())
                .verified(verification.getVerified())
                .createdAt(verification.getCreatedAt())
                .build();
    }
}
