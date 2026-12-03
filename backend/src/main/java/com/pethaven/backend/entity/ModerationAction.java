package com.pethaven.backend.entity;

import jakarta.persistence.*;
import java.time.Instant;

// FR-057, FR-062: every suspend or reinstate is recorded
@Entity
@Table(name = "moderation_action")
public class ModerationAction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "action_id")
    private Long actionId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pet_id", nullable = false)
    private Pet pet;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "admin_id", nullable = false)
    private User admin;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ModerationActionType action;

    @Column(length = 500)
    private String reason;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected ModerationAction() {
    }

    public ModerationAction(Pet pet, User admin, ModerationActionType action, String reason) {
        this.pet = pet;
        this.admin = admin;
        this.action = action;
        this.reason = reason;
    }

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }

    public Long getActionId() { return actionId; }
    public Pet getPet() { return pet; }
    public User getAdmin() { return admin; }
    public ModerationActionType getAction() { return action; }
    public String getReason() { return reason; }
    public Instant getCreatedAt() { return createdAt; }
}