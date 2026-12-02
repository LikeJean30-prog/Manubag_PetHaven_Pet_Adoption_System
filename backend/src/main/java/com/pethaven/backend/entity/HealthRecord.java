package com.pethaven.backend.entity;

import jakarta.persistence.*;
import java.time.Instant;
import java.time.LocalDate;

@Entity
@Table(name = "health_record")
public class HealthRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "record_id")
    private Long recordId;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "pet_id", nullable = false)
    private Pet pet;

    @Enumerated(EnumType.STRING)
    @Column(name = "record_type", nullable = false, length = 20)
    private RecordType recordType;

    @Column(nullable = false, length = 150)
    private String title;

    @Column(name = "date_administered", nullable = false)
    private LocalDate dateAdministered;

    @Column(name = "next_due_date")
    private LocalDate nextDueDate;

    @Column(length = 1000)
    private String notes;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    protected HealthRecord() {
    }

    public HealthRecord(Pet pet, RecordType recordType, String title,
                        LocalDate dateAdministered, LocalDate nextDueDate, String notes) {
        this.pet = pet;
        this.recordType = recordType;
        this.title = title;
        this.dateAdministered = dateAdministered;
        this.nextDueDate = nextDueDate;
        this.notes = notes;
    }

    @PrePersist
    void onCreate() {
        createdAt = Instant.now();
    }

    public Long getRecordId() { return recordId; }
    public Pet getPet() { return pet; }
    public RecordType getRecordType() { return recordType; }
    public String getTitle() { return title; }
    public LocalDate getDateAdministered() { return dateAdministered; }
    public LocalDate getNextDueDate() { return nextDueDate; }
    public String getNotes() { return notes; }
    public Instant getCreatedAt() { return createdAt; }
}