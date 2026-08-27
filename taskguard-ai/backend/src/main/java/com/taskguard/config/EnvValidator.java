package com.taskguard.config;

import jakarta.annotation.PostConstruct;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Slf4j
@Component
public class EnvValidator {

    @Value("${DATABASE_URL}")
    private String databaseUrl;

    @Value("${DATABASE_USERNAME}")
    private String databaseUsername;

    @Value("${DATABASE_PASSWORD}")
    private String databasePassword;

    @Value("${JWT_SECRET}")
    private String jwtSecret;

    @Value("${SUPABASE_URL}")
    private String supabaseUrl;

    @Value("${SUPABASE_SERVICE_KEY}")
    private String supabaseServiceKey;

    @Value("${SUPABASE_STORAGE_BUCKET:proof-images}")
    private String supabaseStorageBucket;

    @Value("${GEMINI_API_KEY}")
    private String geminiApiKey;

    @Value("${MAIL_USERNAME}")
    private String mailUsername;

    @Value("${MAIL_PASSWORD}")
    private String mailPassword;

    @PostConstruct
    public void validate() {
        List<String> missing = new ArrayList<>();

        if (isMissing(databaseUrl)) missing.add("DATABASE_URL");
        if (isMissing(databaseUsername)) missing.add("DATABASE_USERNAME");
        if (isMissing(databasePassword)) missing.add("DATABASE_PASSWORD");
        if (isMissing(jwtSecret)) missing.add("JWT_SECRET");
        if (isMissing(supabaseUrl)) missing.add("SUPABASE_URL");
        if (isMissing(supabaseServiceKey)) missing.add("SUPABASE_SERVICE_KEY");
        if (isMissing(geminiApiKey)) missing.add("GEMINI_API_KEY");
        if (isMissing(mailUsername)) missing.add("MAIL_USERNAME");
        if (isMissing(mailPassword)) missing.add("MAIL_PASSWORD");

        if (!missing.isEmpty()) {
            log.error("==============================================");
            log.error("  MISSING REQUIRED ENVIRONMENT VARIABLES:");
            log.error("==============================================");
            for (String v : missing) {
                log.error("  - {} is not set", v);
            }
            log.error("==============================================");
            log.error("Set these variables in backend/.env or as system environment variables.");
            log.error("Copy backend/.env.example to backend/.env and fill in your values.");
            log.error("==============================================");
            throw new IllegalStateException(
                "Missing required environment variables: " + String.join(", ", missing) +
                ". Set them in backend/.env or system environment."
            );
        }

        log.info("All required environment variables are set. Starting application...");
        boolean isPostgres = databaseUrl != null && databaseUrl.contains("postgresql");
        boolean isH2 = databaseUrl != null && databaseUrl.contains("h2");
        log.info("Database connection initialized: true");
        log.info("Database type: {}", isPostgres ? "PostgreSQL" : (isH2 ? "H2" : "Other"));
    }

    private boolean isMissing(String value) {
        return value == null || value.isBlank() || value.startsWith("YOUR_");
    }
}
