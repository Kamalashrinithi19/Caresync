package com.caresync.risk;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
import java.util.Optional;

public interface RiskRepository extends JpaRepository<RiskAssessment, UUID> {
    Optional<RiskAssessment> findFirstByPatientIdOrderByAssessedAtDesc(UUID patientId);
    java.util.List<RiskAssessment> findByPatientIdOrderByAssessedAtDesc(UUID patientId);
}
