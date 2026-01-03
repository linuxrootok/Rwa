package com.example.usermanagement.config;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.stereotype.Component;

@Component
public class JwtConfigValidator {

    @Value("${jwt.secret:}")
    private String jwtSecret;

    @EventListener(ApplicationReadyEvent.class)
    public void validateJwtSecret() {
        // Check if using the old insecure default
        if (jwtSecret != null && jwtSecret.equals("mySecretKey")) {
            throw new IllegalStateException(
                "JWT_SECRET must not be 'mySecretKey'. " +
                "Please set a strong secret (at least 32 characters) in your environment variables."
            );
        }
        
        // Warn if using development default in production-like environment
        if (jwtSecret != null && jwtSecret.equals("dev-secret-key-change-in-production-min-32-chars")) {
            String env = System.getenv("SPRING_PROFILES_ACTIVE");
            if (env != null && (env.contains("prod") || env.contains("production"))) {
                throw new IllegalStateException(
                    "JWT_SECRET must be set to a strong secret in production environment. " +
                    "Current value is the development default."
                );
            } else {
                System.err.println("WARNING: Using development JWT_SECRET. For production, set JWT_SECRET environment variable.");
            }
        }
        
        // Warn if secret is too short
        if (jwtSecret != null && jwtSecret.length() < 32 && 
            !jwtSecret.equals("dev-secret-key-change-in-production-min-32-chars")) {
            System.err.println("WARNING: JWT_SECRET is too short (" + jwtSecret.length() + " chars). " +
                             "For production, use at least 32 characters.");
        }
    }
}

