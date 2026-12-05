package com.pethaven.backend.controller;

import com.pethaven.backend.dto.DeviceTokenRequest;
import com.pethaven.backend.dto.NotificationResponse;
import com.pethaven.backend.service.DeviceTokenService;
import com.pethaven.backend.service.NotificationService;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

// Any logged-in user (SecurityConfig: anyRequest().authenticated())
@RestController
@RequestMapping("/api")
public class NotificationController {

    private final NotificationService notificationService;
    private final DeviceTokenService deviceTokenService;

    public NotificationController(NotificationService notificationService,
                                  DeviceTokenService deviceTokenService) {
        this.notificationService = notificationService;
        this.deviceTokenService = deviceTokenService;
    }

    // FR-047
    @PostMapping("/devices")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void registerDevice(@AuthenticationPrincipal Long userId, @Valid @RequestBody DeviceTokenRequest req) {
        deviceTokenService.register(userId, req.token(), req.platform());
    }

    // FR-051: logout on this device
    @PostMapping("/devices/unregister")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void unregisterDevice(@AuthenticationPrincipal Long userId, @Valid @RequestBody DeviceTokenRequest req) {
        deviceTokenService.unregister(userId, req.token());
    }

    // FR-050
    @GetMapping("/notifications")
    public List<NotificationResponse> list(@AuthenticationPrincipal Long userId) {
        return notificationService.listMine(userId);
    }

    @GetMapping("/notifications/unread-count")
    public Map<String, Long> unreadCount(@AuthenticationPrincipal Long userId) {
        return Map.of("count", notificationService.unreadCount(userId));
    }

    @PatchMapping("/notifications/{notificationId}/read")
    public NotificationResponse markRead(@AuthenticationPrincipal Long userId, @PathVariable Long notificationId) {
        return notificationService.markRead(userId, notificationId);
    }

    @PatchMapping("/notifications/read-all")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void markAllRead(@AuthenticationPrincipal Long userId) {
        notificationService.markAllRead(userId);
    }
}
