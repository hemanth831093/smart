package com.taskguard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
public class DashboardResponse {
    private DashboardStats stats;
    private WeeklyProgress weekly;
    private MonthlyProgress monthly;
    private CategoryStats categories;
    private List<RecentActivity> recentActivity;
}
