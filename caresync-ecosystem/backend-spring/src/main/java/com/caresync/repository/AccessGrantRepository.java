package com.caresync.repository;

import com.caresync.entity.AccessGrant;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface AccessGrantRepository extends JpaRepository<AccessGrant, java.util.UUID> {
    boolean existsByPatientIdAndDoctorId(UUID patientId, UUID doctorId);
    boolean existsByPatientIdAndDoctorLicenseNumber(UUID patientId, String doctorLicenseNumber);
    boolean existsByPatientIdAndDoctorIdAndStatus(UUID patientId, UUID doctorId, AccessGrant.GrantStatus status);
    Optional<AccessGrant> findByPatientIdAndDoctorId(UUID patientId, UUID doctorId);
    List<AccessGrant> findByDoctorIdAndStatusOrderByCreatedAtDesc(UUID doctorId, AccessGrant.GrantStatus status);
    List<AccessGrant> findByPatientIdOrderByCreatedAtDesc(UUID patientId);
}
