package com.taskguard.controller;

import com.taskguard.dto.NotificationResponse;
import com.taskguard.dto.SnoozeRequest;
import com.taskguard.service.ReminderService;
import com.taskguard.repository.UserRepository;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final ReminderService reminderService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<NotificationResponse>> getNotifications(Principal principal) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(reminderService.getNotifications(userId));
    }

    @GetMapping("/unread")
    public ResponseEntity<Map<String, Object>> getUnreadCount(Principal principal) {
        String userId = getUserId(principal);
        long count = reminderService.getUnreadCount(userId);
        return ResponseEntity.ok(Map.of("count", count));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<Void> markAsRead(Principal principal, @PathVariable String id) {
        String userId = getUserId(principal);
        reminderService.markAsRead(userId, id);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/tasks/{taskId}/snooze")
    public ResponseEntity<NotificationResponse> snooze(
            Principal principal,
            @PathVariable String taskId,
            @Valid @RequestBody SnoozeRequest request) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(reminderService.snooze(userId, taskId, request));
    }

    private String getUserId(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }
}
