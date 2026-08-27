package com.taskguard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
public class MonthlyProgress {
    private List<WeeklyData> weeks;
    private double monthlyCompletionRate;

    @Data
    @Builder
    @AllArgsConstructor
    public static class WeeklyData {
        private String weekLabel;
        private long completed;
        private long total;
    }
}
