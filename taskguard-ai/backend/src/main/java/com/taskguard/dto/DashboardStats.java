package com.taskguard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.Map;

@Data
@Builder
@AllArgsConstructor
public class DashboardStats {
    private long todayTasks;
    private long completedToday;
    private long pendingToday;
    private long totalTasks;
    private long pendingTasks;
    private long completedTasks;
    private long missedTasks;
    private double completionPercentage;
    private int currentStreak;
    private int longestStreak;
    private long weeklyCompleted;
    private long weeklyTotal;
    private long monthlyCompleted;
    private long monthlyTotal;
    private Map<String, Long> categoryBreakdown;
}
