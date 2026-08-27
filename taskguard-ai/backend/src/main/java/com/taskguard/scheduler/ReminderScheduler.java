package com.taskguard.scheduler;

import com.taskguard.entity.Notification;
import com.taskguard.entity.Task;
import com.taskguard.notification.BrowserNotificationService;
import com.taskguard.repository.NotificationRepository;
import com.taskguard.repository.TaskRepository;
import com.taskguard.service.EmailService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Slf4j
@Component
@RequiredArgsConstructor
public class ReminderScheduler {

    private final TaskRepository taskRepository;
    private final NotificationRepository notificationRepository;
    private final BrowserNotificationService browserNotificationService;
    private final EmailService emailService;

    @Scheduled(fixedRate = 60_000)
    @Transactional
    public void checkDueReminders() {
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now().withSecond(0).withNano(0);

        List<Task> dueTasks = taskRepository.findPendingTasksDueForReminder(today, now);

        for (Task task : dueTasks) {
            List<Notification> existing = notificationRepository
                    .findPendingByTaskIdAndType(task.getId(), "reminder");

            if (existing.isEmpty()) {
                browserNotificationService.createReminder(task);
                log.info("Created reminder notification for task: {}", task.getId());
            }
        }

        checkMissedTasks();
    }

    private void checkMissedTasks() {
        LocalDate today = LocalDate.now();
        LocalTime now = LocalTime.now().withSecond(0).withNano(0);

        List<Task> missedTasks = taskRepository.findPendingTasksMissed(today, now);

        for (Task task : missedTasks) {
            List<Notification> missedNotifs = notificationRepository
                    .findPendingByTaskIdAndType(task.getId(), "missed");

            if (missedNotifs.isEmpty()) {
                task.setStatus("missed");
                taskRepository.save(task);
                browserNotificationService.createMissedNotification(task);
                emailService.notifyContactsOnMissedTask(task);
                log.info("Task marked as missed: {}", task.getId());
            }
        }
    }
}
