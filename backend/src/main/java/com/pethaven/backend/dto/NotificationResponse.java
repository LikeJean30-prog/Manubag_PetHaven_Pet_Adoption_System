package com.pethaven.backend.dto;

import com.pethaven.backend.entity.Notification;
import com.pethaven.backend.entity.NotificationType;
import java.time.Instant;

// FR-050
public record NotificationResponse(
        Long notificationId,
        NotificationType type,
        String title,
        String message,
        Long applicationId,
        boolean read,
        Instant createdAt
) {
    public static NotificationResponse from(Notification n) {
        return new NotificationResponse(
                n.getNotificationId(), n.getType(), n.getTitle(), n.getMessage(),
                n.getApplication() == null ? null : n.getApplication().getApplicationId(),
                n.isRead(), n.getCreatedAt());
    }
}
