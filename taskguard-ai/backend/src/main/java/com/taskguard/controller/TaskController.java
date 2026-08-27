package com.taskguard.controller;

import com.taskguard.dto.*;
import com.taskguard.service.TaskService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import com.taskguard.repository.UserRepository;

@RestController
@RequestMapping("/api/tasks")
@RequiredArgsConstructor
public class TaskController {

    private final TaskService taskService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<TasksListResponse> getAllTasks(
            Principal principal,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String status) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(taskService.getAllTasks(userId, category, status));
    }

    @GetMapping("/search")
    public ResponseEntity<?> searchTasks(
            Principal principal,
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String query) {
        String userId = getUserId(principal);
        String searchTerm = (q != null && !q.isEmpty()) ? q : (query != null ? query : "");
        return ResponseEntity.ok(taskService.searchTasks(userId, searchTerm));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TaskResponse> getTaskById(Principal principal, @PathVariable String id) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(taskService.getTaskById(userId, id));
    }

    @PostMapping
    public ResponseEntity<TaskResponse> createTask(
            Principal principal,
            @Valid @RequestBody CreateTaskRequest request) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(taskService.createTask(userId, request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<TaskResponse> updateTask(
            Principal principal,
            @PathVariable String id,
            @Valid @RequestBody UpdateTaskRequest request) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(taskService.updateTask(userId, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteTask(Principal principal, @PathVariable String id) {
        String userId = getUserId(principal);
        taskService.deleteTask(userId, id);
        return ResponseEntity.noContent().build();
    }

    @PatchMapping("/{id}/complete")
    public ResponseEntity<TaskResponse> completeTask(Principal principal, @PathVariable String id) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(taskService.completeTask(userId, id));
    }

    private String getUserId(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }
}
