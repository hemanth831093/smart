package com.taskguard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
public class TasksListResponse {
    private List<TaskResponse> tasks;
    private long total;
    private long pending;
    private long completed;
    private long missed;
}
