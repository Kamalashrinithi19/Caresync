package com.caresync.user;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;

public interface PatientRepository extends JpaRepository<Patient, UUID> {
    List<Patient> findByFullNameContainingIgnoreCaseOrCareIdContainingIgnoreCase(String name, String careId);
}
