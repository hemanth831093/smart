package com.taskguard.notification;

import com.taskguard.entity.Notification;
import com.taskguard.entity.Task;
import com.taskguard.repository.NotificationRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class BrowserNotificationService {

    private final NotificationRepository notificationRepository;

    public Notification createReminder(Task task) {
        Notification notification = Notification.builder()
                .user(task.getUser())
                .task(task)
                .title("Task Reminder")
                .message("Time to complete: " + task.getTitle())
                .type("reminder")
                .status("pending")
                .scheduledAt(LocalDateTime.now())
                .createdAt(LocalDateTime.now())
                .build();

        return notificationRepository.save(notification);
    }

    public Notification createSnoozeNotification(Task task, int minutes) {
        Notification notification = Notification.builder()
                .user(task.getUser())
                .task(task)
                .title("Task Snoozed")
                .message("Reminder for " + task.getTitle() + " snoozed for " + minutes + " minutes")
                .type("snooze")
                .status("pending")
                .scheduledAt(LocalDateTime.now().plusMinutes(minutes))
                .createdAt(LocalDateTime.now())
                .build();

        return notificationRepository.save(notification);
    }

    public Notification createMissedNotification(Task task) {
        Notification notification = Notification.builder()
                .user(task.getUser())
                .task(task)
                .title("Task Missed")
                .message("You missed: " + task.getTitle())
                .type("missed")
                .status("pending")
                .scheduledAt(LocalDateTime.now())
                .createdAt(LocalDateTime.now())
                .build();

        return notificationRepository.save(notification);
    }
}
