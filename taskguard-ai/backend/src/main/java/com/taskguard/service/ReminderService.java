package com.taskguard.service;

import com.taskguard.dto.NotificationResponse;
import com.taskguard.dto.SnoozeRequest;
import com.taskguard.entity.Notification;
import com.taskguard.entity.Task;
import com.taskguard.notification.BrowserNotificationService;
import com.taskguard.repository.NotificationRepository;
import com.taskguard.repository.TaskRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReminderService {

    private final NotificationRepository notificationRepository;
    private final TaskRepository taskRepository;
    private final BrowserNotificationService browserNotificationService;

    @Transactional(readOnly = true)
    public List<NotificationResponse> getNotifications(String userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(NotificationResponse::fromEntity)
                .toList();
    }

    public long getUnreadCount(String userId) {
        return notificationRepository.countByUserIdAndStatus(userId, "pending");
    }

    @Transactional
    public void markAsRead(String userId, String notificationId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        if (!notification.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }

        notification.setStatus("read");
        notification.setReadAt(LocalDateTime.now());
        notificationRepository.save(notification);
    }

    @Transactional
    public NotificationResponse snooze(String userId, String taskId, SnoozeRequest request) {
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new RuntimeException("Task not found"));

        Notification snoozeNotif = browserNotificationService.createSnoozeNotification(task, request.getMinutes());

        return NotificationResponse.fromEntity(snoozeNotif);
    }
}
