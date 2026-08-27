package com.taskguard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
public class WeeklyProgress {
    private List<DailyData> days;
    private double weeklyCompletionRate;

    @Data
    @Builder
    @AllArgsConstructor
    public static class DailyData {
        private String date;
        private String dayName;
        private long completed;
        private long total;
    }
}
