package com.pethaven.backend.entity;

import jakarta.persistence.*;
import java.time.Instant;

@Entity
@Table(name = "adoption_application")
public class AdoptionApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "application_id")
    private Long applicationId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pet_id", nullable = false)
    private Pet pet;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "adopter_id", nullable = false)
    private User adopter;

    @Column(nullable = false, length = 1000)
    private String reason;

    @Enumerated(EnumType.STRING)
    @Column(name = "housing_type", nullable = false, length = 30)
    private HousingType housingType;

    @Column(name = "household_details", nullable = false, length = 1000)
    private String householdDetails;

    @Column(name = "other_pets", length = 500)
    private String otherPets;

    @Column(name = "prior_experience", length = 1000)
    private String priorExperience;

    @Column(nullable = false)
    private boolean confirmed;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private ApplicationStatus status = ApplicationStatus.SUBMITTED;

    @Column(length = 1000)
    private String remarks;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "reviewed_by")
    private User reviewedBy;

    @Column(name = "decided_at")
    private Instant decidedAt;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
        updatedAt = createdAt;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public Long getApplicationId() { return applicationId; }
    public Pet getPet() { return pet; }
    public User getAdopter() { return adopter; }
    public String getReason() { return reason; }
    public HousingType getHousingType() { return housingType; }
    public String getHouseholdDetails() { return householdDetails; }
    public String getOtherPets() { return otherPets; }
    public String getPriorExperience() { return priorExperience; }
    public boolean isConfirmed() { return confirmed; }
    public ApplicationStatus getStatus() { return status; }
    public String getRemarks() { return remarks; }
    public User getReviewedBy() { return reviewedBy; }
    public Instant getDecidedAt() { return decidedAt; }
    public Instant getCreatedAt() { return createdAt; }
    public Instant getUpdatedAt() { return updatedAt; }

    public void setPet(Pet pet) { this.pet = pet; }
    public void setAdopter(User adopter) { this.adopter = adopter; }
    public void setReason(String reason) { this.reason = reason; }
    public void setHousingType(HousingType housingType) { this.housingType = housingType; }
    public void setHouseholdDetails(String householdDetails) { this.householdDetails = householdDetails; }
    public void setOtherPets(String otherPets) { this.otherPets = otherPets; }
    public void setPriorExperience(String priorExperience) { this.priorExperience = priorExperience; }
    public void setConfirmed(boolean confirmed) { this.confirmed = confirmed; }
    public void setStatus(ApplicationStatus status) { this.status = status; }
    public void setRemarks(String remarks) { this.remarks = remarks; }
    public void setReviewedBy(User reviewedBy) { this.reviewedBy = reviewedBy; }
    public void setDecidedAt(Instant decidedAt) { this.decidedAt = decidedAt; }
}