package com.caresync.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "medication_adherence")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MedicationAdherence {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false)
    private Long prescriptionId;

    @Column(nullable = false)
    private LocalDate takenDate;

    @Column(nullable = false)
    private Boolean isTaken;

    private String remarks;
}
