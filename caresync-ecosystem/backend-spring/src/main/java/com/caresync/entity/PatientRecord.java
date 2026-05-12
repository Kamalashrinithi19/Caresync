package com.caresync.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "patient_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PatientRecord {
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private java.util.UUID id;

    @Column(nullable = false)
    private java.util.UUID userId;

    private Integer age;
    private Float bmi;
    private Integer systolicBP;
    private Integer glucose;

    private Boolean isClinicalEntry;
    private Boolean isDoctorVerified;

    private Float riskScore; // Probablity from ML service
    private Integer riskLevel; // 0: Normal, 1: Attention, 2: Critical

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    protected void onCreate() {
        createdAt = LocalDateTime.now();
    }
}
