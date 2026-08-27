package com.taskguard.dto;

import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class SnoozeRequest {

    @NotNull(message = "Minutes is required")
    @Min(value = 1, message = "Snooze must be at least 1 minute")
    private Integer minutes;
}
