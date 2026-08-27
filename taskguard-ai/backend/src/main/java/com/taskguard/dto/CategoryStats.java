package com.taskguard.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

import java.util.List;

@Data
@Builder
@AllArgsConstructor
public class CategoryStats {
    private List<CategoryData> categories;

    @Data
    @Builder
    @AllArgsConstructor
    public static class CategoryData {
        private String category;
        private long total;
        private long completed;
        private long pending;
        private long missed;
        private double completionRate;
    }
}
