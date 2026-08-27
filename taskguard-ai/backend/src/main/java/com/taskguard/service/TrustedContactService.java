package com.taskguard.service;

import com.taskguard.entity.TrustedContact;
import com.taskguard.entity.User;
import com.taskguard.exception.NotFoundException;
import com.taskguard.repository.TrustedContactRepository;
import com.taskguard.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.regex.Pattern;

@Service
@RequiredArgsConstructor
public class TrustedContactService {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}$");

    private final TrustedContactRepository trustedContactRepository;
    private final UserRepository userRepository;

    private static void validateEmail(String email) {
        if (email == null || !EMAIL_PATTERN.matcher(email.trim()).matches()) {
            throw new RuntimeException("Invalid email format");
        }
    }

    private static String requireName(String name) {
        if (name == null || name.isBlank()) {
            throw new RuntimeException("Contact name is required");
        }
        return name.trim();
    }

    @Transactional(readOnly = true)
    public List<TrustedContact> getAllContacts(String userId) {
        return trustedContactRepository.findByUserIdOrderByCreatedAtDesc(userId);
    }

    @Transactional(readOnly = true)
    public TrustedContact getContactById(String userId, String contactId) {
        return trustedContactRepository.findByIdAndUserId(contactId, userId)
                .orElseThrow(() -> new NotFoundException("Contact not found"));
    }

    @Transactional
    public TrustedContact createContact(String userId, String name, String email, String relationship) {
        validateEmail(email);
        String validName = requireName(name);

        String normalizedEmail = email.trim().toLowerCase();
        if (trustedContactRepository.existsByUserIdAndEmail(userId, normalizedEmail)) {
            throw new RuntimeException("A contact with this email already exists");
        }

        User user = userRepository.findById(userId)
                .orElseThrow(() -> new NotFoundException("User not found"));

        TrustedContact contact = TrustedContact.builder()
                .user(user)
                .name(validName)
                .email(normalizedEmail)
                .relationship(relationship)
                .build();

        return trustedContactRepository.save(contact);
    }

    @Transactional
    public TrustedContact updateContact(String userId, String contactId, String name, String email, String relationship) {
        validateEmail(email);
        String validName = requireName(name);

        TrustedContact contact = trustedContactRepository.findByIdAndUserId(contactId, userId)
                .orElseThrow(() -> new NotFoundException("Contact not found"));

        String newEmail = email.trim().toLowerCase();
        if (!newEmail.equals(contact.getEmail()) &&
                trustedContactRepository.existsByUserIdAndEmail(userId, newEmail)) {
            throw new RuntimeException("A contact with this email already exists");
        }

        contact.setName(validName);
        contact.setEmail(newEmail);
        contact.setRelationship(relationship);

        return trustedContactRepository.save(contact);
    }

    @Transactional
    public void deleteContact(String userId, String contactId) {
        TrustedContact contact = trustedContactRepository.findByIdAndUserId(contactId, userId)
                .orElseThrow(() -> new NotFoundException("Contact not found"));

        trustedContactRepository.delete(contact);
    }
}
