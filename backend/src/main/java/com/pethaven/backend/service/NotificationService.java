package com.pethaven.backend.service;

import com.pethaven.backend.dto.NotificationResponse;
import com.pethaven.backend.entity.*;
import com.pethaven.backend.event.PushRequestedEvent;
import com.pethaven.backend.repository.NotificationRepository;
import java.util.List;
import java.util.Map;
import org.springframework.context.ApplicationEventPublisher;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final ApplicationEventPublisher events;

    public NotificationService(NotificationRepository notificationRepository,
                               ApplicationEventPublisher events) {
        this.notificationRepository = notificationRepository;
        this.events = events;
    }

    // FR-048, FR-049: called inside the decision transaction; the push goes out after commit
    @Transactional
    public void applicationStatusChanged(AdoptionApplication application) {
        String pet = application.getPet().getName();
        String title;
        String body;
        switch (application.getStatus()) {
            case UNDER_REVIEW -> {
                title = "Application under review";
                body = "Your application for " + pet + " is now under review.";
            }
            case APPROVED -> {
                title = "Application approved";
                body = "Good news! Your application for " + pet + " was approved.";
            }
            case REJECTED -> {
                title = "Application not approved";
                body = "Your application for " + pet + " was not approved.";
            }
            default -> {
                return;                                // only these three statuses notify (FR-048)
            }
        }

        User adopter = application.getAdopter();
        notificationRepository.save(new Notification(adopter, application,
                NotificationType.APPLICATION_STATUS, title, body));

        events.publishEvent(new PushRequestedEvent(adopter.getUserId(), title, body, Map.of(
                "type", NotificationType.APPLICATION_STATUS.name(),
                "applicationId", String.valueOf(application.getApplicationId()),
                "status", application.getStatus().name(),
                "petName", pet)));
    }

    // FR-052: the shelter gets an in-app notification for every new application
    @Transactional
    public void newApplication(AdoptionApplication application) {
        User shelterUser = application.getPet().getShelter().getUser();
        User adopter = application.getAdopter();
        notificationRepository.save(new Notification(shelterUser, application,
                NotificationType.NEW_APPLICATION,
                "New adoption application",
                adopter.getFirstName() + " " + adopter.getLastName() + " applied to adopt "
                        + application.getPet().getName() + "."));
    }

    // FR-050
    @Transactional(readOnly = true)
    public List<NotificationResponse> listMine(Long userId) {
        return notificationRepository.findTop50ByUser_UserIdOrderByCreatedAtDesc(userId).stream()
                .map(NotificationResponse::from).toList();
    }

    @Transactional(readOnly = true)
    public long unreadCount(Long userId) {
        return notificationRepository.countByUser_UserIdAndReadFalse(userId);
    }

    @Transactional
    public NotificationResponse markRead(Long userId, Long notificationId) {
        Notification n = notificationRepository.findByNotificationIdAndUser_UserId(notificationId, userId)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Notification not found."));
        n.setRead(true);
        return NotificationResponse.from(n);
    }

    @Transactional
    public void markAllRead(Long userId) {
        notificationRepository.markAllRead(userId);
    }
}
