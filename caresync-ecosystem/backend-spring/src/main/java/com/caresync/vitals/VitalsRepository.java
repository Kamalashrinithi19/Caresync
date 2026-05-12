package com.caresync.vitals;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.UUID;
import java.util.Optional;
import java.util.List;

public interface VitalsRepository extends JpaRepository<PatientVitals, UUID> {
    Optional<PatientVitals> findFirstByPatientIdOrderByRecordedAtDesc(UUID patientId);
    List<PatientVitals> findByPatientIdOrderByRecordedAtDesc(UUID patientId);
}
