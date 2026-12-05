package com.pethaven.backend.config;

import com.google.auth.oauth2.GoogleCredentials;
import com.google.firebase.FirebaseApp;
import com.google.firebase.FirebaseOptions;
import com.google.firebase.messaging.FirebaseMessaging;
import java.io.FileInputStream;
import java.io.IOException;
import java.io.InputStream;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;
import org.springframework.scheduling.annotation.EnableAsync;

// Firebase Cloud Messaging (FR-048). If the service-account file is missing, push is turned off
// but in-app notifications still work (NFR-021: an external failure must not stop the app).
@Configuration
@EnableAsync
public class FirebaseConfig {

    private static final Logger log = LoggerFactory.getLogger(FirebaseConfig.class);

    private final FirebaseMessaging messaging;

    public FirebaseConfig(@Value("${app.firebase.credentials}") String credentialsPath) {
        this.messaging = init(credentialsPath);
    }

    public FirebaseMessaging messaging() {
        return messaging;
    }

    private static FirebaseMessaging init(String path) {
        if (path == null || path.isBlank()) {
            log.warn("FIREBASE_CREDENTIALS is not set: push notifications are disabled");
            return null;
        }
        try (InputStream in = new FileInputStream(path)) {
            FirebaseOptions options = FirebaseOptions.builder()
                    .setCredentials(GoogleCredentials.fromStream(in))
                    .setConnectTimeout(5_000)          // hardening: ms
                    .setReadTimeout(10_000)
                    .build();
            FirebaseApp app = FirebaseApp.getApps().isEmpty()
                    ? FirebaseApp.initializeApp(options)
                    : FirebaseApp.getInstance();
            log.info("Firebase Cloud Messaging is ready");
            return FirebaseMessaging.getInstance(app);
        } catch (IOException | RuntimeException e) {
            log.error("Could not start Firebase ({}): push notifications are disabled", e.getMessage());
            return null;
        }
    }
}
