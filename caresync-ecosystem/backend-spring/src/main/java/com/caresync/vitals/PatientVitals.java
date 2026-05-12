package com.caresync.vitals;

import com.caresync.user.Patient;
import com.caresync.user.User;
import jakarta.persistence.*;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.SQLDelete;
import org.hibernate.annotations.SQLRestriction;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "patient_vitals")
@SQLDelete(sql = "UPDATE patient_vitals SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("deleted_at IS NULL")
public class PatientVitals {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "recorded_by")
    private User recordedBy;

    @CreationTimestamp
    @Column(name = "recorded_at", updatable = false)
    private LocalDateTime recordedAt;

    @Column(name = "reading_date", nullable = false)
    private java.time.LocalDate readingDate;

    @Column(name = "vital_type", length = 30)
    private String vitalType;

    @Column(precision = 10, scale = 2)
    private BigDecimal value;

    @Column(name = "is_historical")
    private Boolean isHistorical = false;

    // --- The 13 ML Features (Now Nullable for individual entries) ---
    
    @Min(1) @Max(120)
    private Integer age;

    @Min(0) @Max(1)
    private Short sex;

    @Min(0) @Max(3)
    private Short cp;

    @Min(60) @Max(250)
    private Integer trestbps;

    @Min(100) @Max(600)
    private Integer chol;

    @Min(0) @Max(1)
    private Short fbs;

    @Min(0) @Max(2)
    private Short restecg;

    @Min(50) @Max(250)
    private Integer thalach;

    @Min(0) @Max(1)
    private Short exang;

    @Column(precision = 4, scale = 2)
    private BigDecimal oldpeak;

    @Min(0) @Max(2)
    private Short slope;

    @Min(0) @Max(3)
    private Short ca;

    @Min(1) @Max(3)
    private Short thal;
    
    private Integer glucose;
    
    private BigDecimal height;
    
    private BigDecimal weight;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "risk_level", length = 10)
    private String riskLevel;

    @Column(name = "prediction_confidence", precision = 5, scale = 4)
    private BigDecimal predictionConfidence;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;
}
