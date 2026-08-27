package com.taskguard.dto;

import com.taskguard.entity.Task;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.time.LocalDateTime;

@Data
@Builder
@AllArgsConstructor
public class TaskResponse {
    private String id;
    private String userId;
    private String title;
    private String description;
    private String category;
    private String priority;
    private String reminderDate;
    private String reminderTime;
    private String status;
    private Boolean proofRequired;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public static TaskResponse fromEntity(Task task) {
        return TaskResponse.builder()
                .id(task.getId())
                .userId(task.getUser().getId())
                .title(task.getTitle())
                .description(task.getDescription())
                .category(task.getCategory())
                .priority(task.getPriority())
                .reminderDate(task.getReminderDate() != null ? task.getReminderDate().toString() : null)
                .reminderTime(task.getReminderTime() != null ? task.getReminderTime().toString() : null)
                .status(task.getStatus())
                .proofRequired(task.getProofRequired())
                .createdAt(task.getCreatedAt())
                .updatedAt(task.getUpdatedAt())
                .build();
    }
}
