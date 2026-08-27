package com.taskguard.dto;

import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class UpdateTaskRequest {

    @Size(min = 1, max = 200, message = "Title must be between 1 and 200 characters")
    private String title;

    @Size(max = 2000, message = "Description must not exceed 2000 characters")
    private String description;

    private String category;

    private String priority;

    private String reminderDate;

    private String reminderTime;

    private Boolean proofRequired;

    private String status;
}
