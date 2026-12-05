package com.pethaven.backend.service;

import com.google.firebase.messaging.AndroidConfig;
import com.google.firebase.messaging.AndroidNotification;
import com.google.firebase.messaging.BatchResponse;
import com.google.firebase.messaging.FirebaseMessaging;
import com.google.firebase.messaging.FirebaseMessagingException;
import com.google.firebase.messaging.Message;
import com.google.firebase.messaging.MessagingErrorCode;
import com.google.firebase.messaging.SendResponse;
import com.pethaven.backend.config.FirebaseConfig;
import com.pethaven.backend.event.PushRequestedEvent;
import java.util.ArrayList;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.transaction.event.TransactionPhase;
import org.springframework.transaction.event.TransactionalEventListener;

// FR-048, FR-049, FR-051, NFR-005: sends the push through FCM right after the status change is saved
@Service
public class PushService {

    private static final Logger log = LoggerFactory.getLogger(PushService.class);

    private final FirebaseConfig firebase;
    private final DeviceTokenService deviceTokenService;

    public PushService(FirebaseConfig firebase, DeviceTokenService deviceTokenService) {
        this.firebase = firebase;
        this.deviceTokenService = deviceTokenService;
    }

    @Async
    @TransactionalEventListener(phase = TransactionPhase.AFTER_COMMIT)
    public void onPushRequested(PushRequestedEvent event) {
        FirebaseMessaging messaging = firebase.messaging();
        if (messaging == null) {
            return;                                   // push disabled; in-app notification was still saved
        }
        List<String> tokens = deviceTokenService.tokensOf(event.userId());
        if (tokens.isEmpty()) {
            return;
        }

        List<Message> messages = tokens.stream().map(token -> Message.builder()
                .setToken(token)
                .setNotification(com.google.firebase.messaging.Notification.builder()
                        .setTitle(event.title())
                        .setBody(event.body())
                        .build())
                .putAllData(event.data())
                .setAndroidConfig(AndroidConfig.builder()
                        .setPriority(AndroidConfig.Priority.HIGH)
                        .setNotification(AndroidNotification.builder()
                                .setChannelId("application_updates")
                                .build())
                        .build())
                .build()).toList();

        try {
            BatchResponse batch = messaging.sendEach(messages);
            List<String> invalid = new ArrayList<>();
            List<SendResponse> responses = batch.getResponses();
            for (int i = 0; i < responses.size(); i++) {
                SendResponse r = responses.get(i);
                if (!r.isSuccessful()) {
                    FirebaseMessagingException ex = r.getException();
                    MessagingErrorCode code = ex == null ? null : ex.getMessagingErrorCode();
                    if (code == MessagingErrorCode.UNREGISTERED || code == MessagingErrorCode.INVALID_ARGUMENT) {
                        invalid.add(tokens.get(i));
                    } else {
                        log.warn("Push to one device failed: {}", ex == null ? "unknown" : ex.getMessage());
                    }
                }
            }
            deviceTokenService.removeInvalid(invalid);
            log.info("Push sent to user {}: {} ok, {} failed", event.userId(),
                    batch.getSuccessCount(), batch.getFailureCount());
        } catch (FirebaseMessagingException | RuntimeException e) {
            log.error("Push sending failed: {}", e.getMessage());   // NFR-021: never breaks the request
        }
    }
}
