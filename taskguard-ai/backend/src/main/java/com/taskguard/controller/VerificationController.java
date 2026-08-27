package com.taskguard.controller;

import com.taskguard.dto.UploadResponse;
import com.taskguard.dto.VerificationResponse;
import com.taskguard.service.VerificationService;
import com.taskguard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/verification")
@RequiredArgsConstructor
public class VerificationController {

    private final VerificationService verificationService;
    private final UserRepository userRepository;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadProof(
            Principal principal,
            @RequestParam("taskId") String taskId,
            @RequestParam("file") MultipartFile file) {
        try {
            String userId = getUserId(principal);
            UploadResponse response = verificationService.uploadProof(userId, taskId, file);
            return ResponseEntity.ok(response);
        } catch (IllegalStateException e) {
            return ResponseEntity.status(500).body(Map.of("message", e.getMessage()));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @GetMapping("/{taskId}")
    public ResponseEntity<List<VerificationResponse>> getVerificationHistory(
            Principal principal,
            @PathVariable String taskId) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(verificationService.getVerificationHistory(userId, taskId));
    }

    private String getUserId(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }
}
