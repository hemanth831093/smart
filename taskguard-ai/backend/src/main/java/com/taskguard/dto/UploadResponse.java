package com.taskguard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class UploadResponse {
    private VerificationResponse verification;
    private String taskStatus;
    private String message;
}
