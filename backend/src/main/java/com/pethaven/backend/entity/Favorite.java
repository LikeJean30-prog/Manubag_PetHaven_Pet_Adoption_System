package com.pethaven.backend.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "favorite",
        uniqueConstraints = @UniqueConstraint(name = "uk_favorite_adopter_pet",
                columnNames = {"adopter_id", "pet_id"}))   // FR-035: a pet appears at most once
public class Favorite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "favorite_id")
    private Long favoriteId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "adopter_id", nullable = false)
    private User adopter;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pet_id", nullable = false)
    private Pet pet;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected Favorite() {
    }

    public Favorite(User adopter, Pet pet) {
        this.adopter = adopter;
        this.pet = pet;
    }

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }

    public Long getFavoriteId() { return favoriteId; }
    public User getAdopter() { return adopter; }
    public Pet getPet() { return pet; }
    public Instant getCreatedAt() { return createdAt; }
}