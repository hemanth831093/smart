package com.taskguard.controller;

import com.taskguard.entity.TrustedContact;
import com.taskguard.service.TrustedContactService;
import com.taskguard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/contacts")
@RequiredArgsConstructor
public class TrustedContactController {

    private final TrustedContactService trustedContactService;
    private final UserRepository userRepository;

    @GetMapping
    public ResponseEntity<List<TrustedContact>> getAllContacts(Principal principal) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(trustedContactService.getAllContacts(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<TrustedContact> getContactById(Principal principal, @PathVariable String id) {
        String userId = getUserId(principal);
        return ResponseEntity.ok(trustedContactService.getContactById(userId, id));
    }

    @PostMapping
    public ResponseEntity<?> createContact(Principal principal, @RequestBody Map<String, String> body) {
        try {
            String userId = getUserId(principal);
            TrustedContact contact = trustedContactService.createContact(
                    userId,
                    body.get("name"),
                    body.get("email"),
                    body.get("relationship")
            );
            return ResponseEntity.ok(contact);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<?> updateContact(Principal principal, @PathVariable String id, @RequestBody Map<String, String> body) {
        try {
            String userId = getUserId(principal);
            TrustedContact contact = trustedContactService.updateContact(
                    userId,
                    id,
                    body.get("name"),
                    body.get("email"),
                    body.get("relationship")
            );
            return ResponseEntity.ok(contact);
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<?> deleteContact(Principal principal, @PathVariable String id) {
        try {
            String userId = getUserId(principal);
            trustedContactService.deleteContact(userId, id);
            return ResponseEntity.ok(Map.of("message", "Contact deleted"));
        } catch (RuntimeException e) {
            return ResponseEntity.badRequest().body(Map.of("message", e.getMessage()));
        }
    }

    private String getUserId(Principal principal) {
        return userRepository.findByEmail(principal.getName())
                .orElseThrow(() -> new RuntimeException("User not found"))
                .getId();
    }
}
