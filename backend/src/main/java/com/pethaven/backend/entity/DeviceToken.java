package com.pethaven.backend.entity;

import jakarta.persistence.*;
import java.time.Instant;

// FR-047: one row per device; a user can have many (NFR-033: fcm_token is unique)
@Entity
@Table(name = "device_token")
public class DeviceToken {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "token_id")
    private Long tokenId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(name = "fcm_token", nullable = false, unique = true, length = 512)
    private String fcmToken;

    @Column(nullable = false, length = 20)
    private String platform;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "last_seen_at", nullable = false)
    private Instant lastSeenAt;

    protected DeviceToken() {
    }

    public DeviceToken(User user, String fcmToken, String platform) {
        this.user = user;
        this.fcmToken = fcmToken;
        this.platform = platform;
    }

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
        lastSeenAt = createdAt;
    }

    public Long getTokenId() { return tokenId; }
    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }
    public String getFcmToken() { return fcmToken; }
    public String getPlatform() { return platform; }
    public void setPlatform(String platform) { this.platform = platform; }
    public Instant getLastSeenAt() { return lastSeenAt; }
    public void touch() { this.lastSeenAt = Instant.now(); }
}
