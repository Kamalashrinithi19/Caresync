package com.caresync.risk;

import com.caresync.user.Patient;
import com.caresync.vitals.PatientVitals;
import jakarta.persistence.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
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
@Table(name = "risk_assessments")
@SQLDelete(sql = "UPDATE risk_assessments SET deleted_at = CURRENT_TIMESTAMP WHERE id = ?")
@SQLRestriction("deleted_at IS NULL")
public class RiskAssessment {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "patient_id", nullable = false)
    private Patient patient;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vitals_id")
    private PatientVitals vitals;

    @Column(name = "risk_probability", nullable = false, precision = 5, scale = 4)
    private BigDecimal riskProbability;

    @Column(name = "risk_level", nullable = false, length = 10)
    private String riskLevel;

    private Short prediction;

    @Column(columnDefinition = "jsonb")
    @JdbcTypeCode(SqlTypes.JSON)
    private String explanation;

    @Column(name = "model_version", length = 20)
    private String modelVersion = "RF-v1.0";

    @CreationTimestamp
    @Column(name = "assessed_at", updatable = false)
    private LocalDateTime assessedAt;

    @Column(name = "deleted_at")
    private LocalDateTime deletedAt;
}
