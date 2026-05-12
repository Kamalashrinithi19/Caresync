package com.caresync.repository;

import com.caresync.entity.PatientRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PatientRecordRepository extends JpaRepository<PatientRecord, java.util.UUID> {
    List<PatientRecord> findByUserId(java.util.UUID userId);
    List<PatientRecord> findByRiskLevelGreaterThanEqual(Integer riskLevel);
}
