package com.taskguard.service;

import com.taskguard.dto.*;
import com.taskguard.entity.Task;
import com.taskguard.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.time.temporal.ChronoUnit;
import java.time.temporal.TemporalAdjusters;
import java.util.*;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class DashboardService {

    private final TaskRepository taskRepository;

    public DashboardResponse getDashboard(String userId) {
        DashboardStats stats = getStats(userId);
        WeeklyProgress weekly = getWeeklyProgress(userId);
        MonthlyProgress monthly = getMonthlyProgress(userId);
        CategoryStats categories = getCategoryStats(userId);
        List<RecentActivity> recentActivity = getRecentActivity(userId);

        return DashboardResponse.builder()
                .stats(stats)
                .weekly(weekly)
                .monthly(monthly)
                .categories(categories)
                .recentActivity(recentActivity)
                .build();
    }

    public DashboardStats getStats(String userId) {
        LocalDate today = LocalDate.now();
        LocalDateTime todayStart = today.atStartOfDay();
        LocalDateTime todayEnd = today.atTime(LocalTime.MAX);

        long todayTasks = taskRepository.findByUserIdAndCreatedAtBetweenOrderByCreatedAtDesc(userId, todayStart, todayEnd).size();

        long totalTasks = taskRepository.countByUserIdAndStatus(userId, "pending")
                + taskRepository.countByUserIdAndStatus(userId, "completed")
                + taskRepository.countByUserIdAndStatus(userId, "missed");

        long pendingTasks = taskRepository.countByUserIdAndStatus(userId, "pending");
        long completedTasks = taskRepository.countByUserIdAndStatus(userId, "completed");
        long missedTasks = taskRepository.countByUserIdAndStatus(userId, "missed");

        long completedToday = taskRepository.findByUserIdAndStatusAndUpdatedAtBetween(userId, "completed", todayStart, todayEnd).size();
        long pendingToday = taskRepository.findByUserIdAndStatusAndUpdatedAtBetween(userId, "pending", todayStart, todayEnd).size();

        double completionPercentage = totalTasks > 0 ? (double) completedTasks / totalTasks * 100 : 0;

        int[] streaks = calculateStreaks(userId);
        int currentStreak = streaks[0];
        int longestStreak = streaks[1];

        LocalDateTime weekStart = today.with(TemporalAdjusters.previousOrSame(DayOfWeek.MONDAY)).atStartOfDay();
        LocalDateTime weekEnd = today.atTime(LocalTime.MAX);
        long weeklyCompleted = taskRepository.findByUserIdAndStatusAndUpdatedAtBetween(userId, "completed", weekStart, weekEnd).size();
        long weeklyTotal = taskRepository.findByUserIdAndCreatedAtBetweenOrderByCreatedAtDesc(userId, weekStart, weekEnd).size();

        LocalDateTime monthStart = today.withDayOfMonth(1).atStartOfDay();
        long monthlyCompleted = taskRepository.findByUserIdAndStatusAndUpdatedAtBetween(userId, "completed", monthStart, todayEnd).size();
        long monthlyTotal = taskRepository.findByUserIdAndCreatedAtBetweenOrderByCreatedAtDesc(userId, monthStart, todayEnd).size();

        Map<String, Long> categoryBreakdown = new HashMap<>();
        List<Object[]> categoryCounts = taskRepository.countByCategory(userId);
        for (Object[] row : categoryCounts) {
            String category = (String) row[0];
            Long count = (Long) row[1];
            categoryBreakdown.put(category, count);
        }

        return DashboardStats.builder()
                .todayTasks(todayTasks)
                .completedToday(completedToday)
                .pendingToday(pendingToday)
                .totalTasks(totalTasks)
                .pendingTasks(pendingTasks)
                .completedTasks(completedTasks)
                .missedTasks(missedTasks)
                .completionPercentage(completionPercentage)
                .currentStreak(currentStreak)
                .longestStreak(longestStreak)
                .weeklyCompleted(weeklyCompleted)
                .weeklyTotal(weeklyTotal)
                .monthlyCompleted(monthlyCompleted)
                .monthlyTotal(monthlyTotal)
                .categoryBreakdown(categoryBreakdown)
                .build();
    }

    public WeeklyProgress getWeeklyProgress(String userId) {
        LocalDate today = LocalDate.now();
        List<WeeklyProgress.DailyData> days = new ArrayList<>();
        DateTimeFormatter dayFormatter = DateTimeFormatter.ofPattern("EEE");

        long weekCompleted = 0;
        long weekTotal = 0;

        for (int i = 6; i >= 0; i--) {
            LocalDate date = today.minusDays(i);
            LocalDateTime dayStart = date.atStartOfDay();
            LocalDateTime dayEnd = date.atTime(LocalTime.MAX);

            long completed = taskRepository.findByUserIdAndStatusAndUpdatedAtBetween(userId, "completed", dayStart, dayEnd).size();
            long total = taskRepository.findByUserIdAndCreatedAtBetweenOrderByCreatedAtDesc(userId, dayStart, dayEnd).size();

            weekCompleted += completed;
            weekTotal += total;

            days.add(WeeklyProgress.DailyData.builder()
                    .date(date.toString())
                    .dayName(date.format(dayFormatter))
                    .completed(completed)
                    .total(total)
                    .build());
        }

        double rate = weekTotal > 0 ? (double) weekCompleted / weekTotal * 100 : 0;

        return WeeklyProgress.builder()
                .days(days)
                .weeklyCompletionRate(rate)
                .build();
    }

    public MonthlyProgress getMonthlyProgress(String userId) {
        LocalDate today = LocalDate.now();
        LocalDate monthStart = today.withDayOfMonth(1);
        LocalDate monthEnd = today.with(TemporalAdjusters.lastDayOfMonth());

        List<MonthlyProgress.WeeklyData> weeks = new ArrayList<>();
        DateTimeFormatter weekFormatter = DateTimeFormatter.ofPattern("MMM d");

        LocalDate weekStart = monthStart;
        long monthCompleted = 0;
        long monthTotal = 0;

        while (weekStart.isBefore(monthEnd) || weekStart.equals(monthEnd)) {
            LocalDate weekEndDate = weekStart.plusDays(6);
            if (weekEndDate.isAfter(monthEnd)) {
                weekEndDate = monthEnd;
            }

            long completed = taskRepository.findByUserIdAndStatusAndUpdatedAtBetween(
                    userId, "completed", weekStart.atStartOfDay(), weekEndDate.atTime(LocalTime.MAX)).size();
            long total = taskRepository.findByUserIdAndCreatedAtBetweenOrderByCreatedAtDesc(
                    userId, weekStart.atStartOfDay(), weekEndDate.atTime(LocalTime.MAX)).size();

            monthCompleted += completed;
            monthTotal += total;

            String label = weekStart.format(weekFormatter) + " - " + weekEndDate.format(weekFormatter);

            weeks.add(MonthlyProgress.WeeklyData.builder()
                    .weekLabel(label)
                    .completed(completed)
                    .total(total)
                    .build());

            weekStart = weekStart.plusDays(7);
        }

        double rate = monthTotal > 0 ? (double) monthCompleted / monthTotal * 100 : 0;

        return MonthlyProgress.builder()
                .weeks(weeks)
                .monthlyCompletionRate(rate)
                .build();
    }

    public CategoryStats getCategoryStats(String userId) {
        Map<String, Map<String, Long>> categoryStatusMap = new HashMap<>();
        Set<String> allCategories = new HashSet<>();

        List<Object[]> categoryStatusCounts = taskRepository.countByCategoryAndStatus(userId);
        for (Object[] row : categoryStatusCounts) {
            String category = (String) row[0];
            String status = (String) row[1];
            Long count = (Long) row[2];

            allCategories.add(category);
            categoryStatusMap.computeIfAbsent(category, k -> new HashMap<>()).put(status, count);
        }

        List<CategoryStats.CategoryData> categories = new ArrayList<>();
        for (String category : allCategories) {
            Map<String, Long> statusMap = categoryStatusMap.getOrDefault(category, new HashMap<>());
            long total = statusMap.values().stream().mapToLong(Long::longValue).sum();
            long completed = statusMap.getOrDefault("completed", 0L);
            long pending = statusMap.getOrDefault("pending", 0L);
            long missed = statusMap.getOrDefault("missed", 0L);
            double rate = total > 0 ? (double) completed / total * 100 : 0;

            categories.add(CategoryStats.CategoryData.builder()
                    .category(category)
                    .total(total)
                    .completed(completed)
                    .pending(pending)
                    .missed(missed)
                    .completionRate(rate)
                    .build());
        }

        categories.sort((a, b) -> Long.compare(b.getTotal(), a.getTotal()));

        return CategoryStats.builder()
                .categories(categories)
                .build();
    }

    public List<RecentActivity> getRecentActivity(String userId) {
        List<Task> recentTasks = taskRepository.findByUserIdOrderByCreatedAtDesc(userId);
        if (recentTasks.size() > 20) {
            recentTasks = recentTasks.subList(0, 20);
        }

        List<RecentActivity> activities = new ArrayList<>();
        for (Task task : recentTasks) {
            String type;
            String description;
            switch (task.getStatus()) {
                case "completed":
                    type = "completed";
                    description = "Completed \"" + task.getTitle() + "\"";
                    break;
                case "missed":
                    type = "missed";
                    description = "Missed \"" + task.getTitle() + "\"";
                    break;
                default:
                    type = "created";
                    description = "Created \"" + task.getTitle() + "\"";
                    break;
            }

            activities.add(RecentActivity.builder()
                    .id(task.getId())
                    .taskTitle(task.getTitle())
                    .taskId(task.getId())
                    .type(type)
                    .description(description)
                    .timestamp(task.getUpdatedAt().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME))
                    .build());
        }

        return activities;
    }

    private int[] calculateStreaks(String userId) {
        List<Task> completedTasks = taskRepository.findByUserIdAndStatusAndUpdatedAtBetween(
                userId, "completed",
                LocalDate.of(2000, 1, 1).atStartOfDay(),
                LocalDateTime.now()
        );

        Set<LocalDate> completionDates = completedTasks.stream()
                .map(t -> t.getUpdatedAt().toLocalDate())
                .collect(Collectors.toSet());

        if (completionDates.isEmpty()) {
            return new int[]{0, 0};
        }

        int currentStreak = 0;
        LocalDate today = LocalDate.now();
        LocalDate checkDate = today;

        while (completionDates.contains(checkDate) || completionDates.contains(checkDate.minusDays(1))) {
            if (completionDates.contains(checkDate)) {
                currentStreak++;
                checkDate = checkDate.minusDays(1);
            } else {
                break;
            }
        }

        int longestStreak = 0;
        int tempStreak = 0;
        LocalDate prev = null;

        List<LocalDate> sortedDates = completionDates.stream()
                .sorted()
                .toList();

        for (LocalDate date : sortedDates) {
            if (prev == null) {
                tempStreak = 1;
            } else if (ChronoUnit.DAYS.between(prev, date) == 1) {
                tempStreak++;
            } else if (ChronoUnit.DAYS.between(prev, date) == 0) {
                continue;
            } else {
                tempStreak = 1;
            }
            prev = date;
            longestStreak = Math.max(longestStreak, tempStreak);
        }

        return new int[]{currentStreak, longestStreak};
    }
}
