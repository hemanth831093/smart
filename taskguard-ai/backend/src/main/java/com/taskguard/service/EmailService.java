package com.taskguard.service;

import com.taskguard.entity.Task;
import com.taskguard.entity.TrustedContact;
import com.taskguard.repository.TrustedContactRepository;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;

import java.io.UnsupportedEncodingException;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender mailSender;
    private final TrustedContactRepository trustedContactRepository;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Async
    public void notifyContactsOnMissedTask(Task task) {
        log.info("Email service invoked: true");
        if (task == null || task.getUser() == null) {
            log.warn("Cannot send email: Task or User is null");
            return;
        }

        List<TrustedContact> contacts = trustedContactRepository.findByUserId(task.getUser().getId());
        boolean hasContacts = !contacts.isEmpty();
        log.info("Trusted contacts found: {}", hasContacts);

        if (!hasContacts) {
            return;
        }

        String subject = "Task Reminder Missed";
        String body = buildMissedTaskEmailBody(task);

        for (TrustedContact contact : contacts) {
            boolean emailAvailable = contact.getEmail() != null && !contact.getEmail().trim().isEmpty();
            log.info("Contact email available: {}", emailAvailable);

            if (emailAvailable) {
                try {
                    sendEmail(contact.getEmail().trim(), subject, body);
                    log.info("Email send success: true");
                } catch (Exception e) {
                    log.error("Email send success: false. Error: {}", e.getMessage());
                }
            }
        }
    }

    private void sendEmail(String to, String subject, String body) throws MessagingException, UnsupportedEncodingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");

        helper.setFrom(fromEmail, "TaskGuard AI");
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(body, true);

        mailSender.send(message);
    }

    private String buildMissedTaskEmailBody(Task task) {
        String userName = (task.getUser() != null && task.getUser().getFullName() != null)
                ? task.getUser().getFullName()
                : "A TaskGuard AI user";
        String taskName = task.getTitle() != null ? task.getTitle() : "Scheduled Task";
        String scheduledTime = (task.getReminderDate() != null ? task.getReminderDate().toString() : "Today")
                + (task.getReminderTime() != null ? " at " + task.getReminderTime().toString() : "");

        return """
            <!DOCTYPE html>
            <html>
            <head><meta charset="UTF-8"></head>
            <body style="font-family: Arial, sans-serif; padding: 20px; color: #333;">
                <div style="max-width: 600px; margin: 0 auto; border: 1px solid #e0e0e0; border-radius: 12px; overflow: hidden;">
                    <div style="background: linear-gradient(135deg, #ef4444, #dc2626); padding: 24px; text-align: center;">
                        <h1 style="color: white; margin: 0; font-size: 24px;">⚠ Task Reminder Missed</h1>
                    </div>
                    <div style="padding: 24px;">
                        <p style="font-size: 16px; line-height: 1.6;">Hello,</p>
                        <p style="font-size: 16px; line-height: 1.6;">
                            <strong>%s</strong> had a scheduled task that has <strong style="color: #dc2626;">not been completed</strong>.
                        </p>
                        <div style="background: #f9fafb; border-radius: 8px; padding: 16px; margin: 16px 0;">
                            <h2 style="font-size: 18px; margin: 0 0 8px 0;">Task Details</h2>
                            <p style="margin: 4px 0;"><strong>Task:</strong> %s</p>
                            <p style="margin: 4px 0;"><strong>Scheduled:</strong> %s</p>
                        </div>
                        <p style="font-size: 16px; line-height: 1.6;">
                            Please check in with them to ensure everything is okay.
                        </p>
                        <p style="font-size: 14px; color: #888; margin-top: 24px;">
                            — TaskGuard AI
                        </p>
                    </div>
                </div>
            </body>
            </html>
            """.formatted(userName, taskName, scheduledTime);
    }
}
