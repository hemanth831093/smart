package com.taskguard.controller;

import com.taskguard.dto.*;
import com.taskguard.service.DashboardService;
import com.taskguard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;

@RestController
@RequestMapping("/api/dashboard")
@RequiredArgsConstructor
public class DashboardController {

    private final DashboardService dashboardService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<DashboardResponse> getDashboard(Principal principal) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(dashboardService.getDashboard(userId));
    }

    @GetMapping("/stats")
    public ResponseEntity<DashboardStats> getStats(Principal principal) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(dashboardService.getStats(userId));
    }

    @GetMapping("/weekly")
    public ResponseEntity<WeeklyProgress> getWeeklyProgress(Principal principal) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(dashboardService.getWeeklyProgress(userId));
    }

    @GetMapping("/monthly")
    public ResponseEntity<MonthlyProgress> getMonthlyProgress(Principal principal) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(dashboardService.getMonthlyProgress(userId));
    }

    @GetMapping("/categories")
    public ResponseEntity<CategoryStats> getCategoryStats(Principal principal) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(dashboardService.getCategoryStats(userId));
    }

    private String getUserId(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }
}
