package com.taskguard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@Builder
@AllArgsConstructor
public class RecentActivity {
    private String id;
    private String taskTitle;
    private String taskId;
    private String type;
    private String description;
    private String timestamp;
}
