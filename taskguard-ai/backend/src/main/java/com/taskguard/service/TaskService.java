package com.taskguard.service;

import com.taskguard.dto.*;
import com.taskguard.entity.Task;
import com.taskguard.entity.User;
import com.taskguard.exception.NotFoundException;
import com.taskguard.repository.AiVerificationRepository;
import com.taskguard.repository.NotificationRepository;
import com.taskguard.repository.TaskRepository;
import com.taskguard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import lombok.extern.slf4j.Slf4j;

import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class TaskService {

    private final TaskRepository taskRepository;
    private final UserRepository userRepository;
    private final NotificationRepository notificationRepository;
    private final AiVerificationRepository aiVerificationRepository;

    public TasksListResponse getAllTasks(String userId, String category, String status) {
        log.info("Task fetch called: true");
        List<Task> tasks;
        if ((category != null && !category.isEmpty()) || (status != null && !status.isEmpty())) {
            tasks = taskRepository.filterByUserId(userId, category, status);
        } else {
            tasks = taskRepository.findByUserIdOrderByCreatedAtDesc(userId);
        }

        List<TaskResponse> taskResponses = tasks.stream()
                .map(TaskResponse::fromEntity)
                .toList();

        long pending = taskRepository.countByUserIdAndStatus(userId, "pending");
        long completed = taskRepository.countByUserIdAndStatus(userId, "completed");
        long missed = taskRepository.countByUserIdAndStatus(userId, "missed");

        log.info("Tasks fetched: {}", taskResponses.size());

        return TasksListResponse.builder()
                .tasks(taskResponses)
                .total(taskResponses.size())
                .pending(pending)
                .completed(completed)
                .missed(missed)
                .build();
    }

    public List<TaskResponse> searchTasks(String userId, String search) {
        return taskRepository.searchByUserId(userId, search).stream()
                .map(TaskResponse::fromEntity)
                .toList();
    }

    public TaskResponse getTaskById(String userId, String taskId) {
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new NotFoundException("Task not found"));
        return TaskResponse.fromEntity(task);
    }

    @Transactional
    public TaskResponse createTask(String userId, CreateTaskRequest request) {
        log.info("Task save called: true");
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        Task task = Task.builder()
                .user(user)
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory())
                .priority(request.getPriority())
                .reminderDate(StringUtils.hasText(request.getReminderDate()) ? LocalDate.parse(request.getReminderDate()) : null)
                .reminderTime(StringUtils.hasText(request.getReminderTime()) ? LocalTime.parse(request.getReminderTime()) : null)
                .proofRequired(request.getProofRequired() != null ? request.getProofRequired() : false)
                .status("pending")
                .build();

        task = taskRepository.save(task);
        log.info("Task save successful: true");
        return TaskResponse.fromEntity(task);
    }

    @Transactional
    public TaskResponse updateTask(String userId, String taskId, UpdateTaskRequest request) {
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new NotFoundException("Task not found"));

        if (request.getTitle() != null) task.setTitle(request.getTitle());
        if (request.getDescription() != null) task.setDescription(request.getDescription());
        if (request.getCategory() != null) task.setCategory(request.getCategory());
        if (request.getPriority() != null) task.setPriority(request.getPriority());
        if (request.getStatus() != null) task.setStatus(request.getStatus());
        if (request.getProofRequired() != null) task.setProofRequired(request.getProofRequired());
        if (request.getReminderDate() != null) task.setReminderDate(StringUtils.hasText(request.getReminderDate()) ? LocalDate.parse(request.getReminderDate()) : null);
        if (request.getReminderTime() != null) task.setReminderTime(StringUtils.hasText(request.getReminderTime()) ? LocalTime.parse(request.getReminderTime()) : null);

        task = taskRepository.save(task);
        return TaskResponse.fromEntity(task);
    }

    @Transactional
    public void deleteTask(String userId, String taskId) {
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new NotFoundException("Task not found"));
        notificationRepository.deleteByTaskId(taskId);
        aiVerificationRepository.deleteByTaskId(taskId);
        taskRepository.delete(task);
    }

    @Transactional
    public TaskResponse completeTask(String userId, String taskId) {
        Task task = taskRepository.findByIdAndUserId(taskId, userId)
                .orElseThrow(() -> new NotFoundException("Task not found"));
        task.setStatus("completed");
        task = taskRepository.save(task);
        return TaskResponse.fromEntity(task);
    }
}
