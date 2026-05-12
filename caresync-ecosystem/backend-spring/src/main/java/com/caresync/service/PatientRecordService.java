package com.caresync.service;

import com.caresync.entity.PatientRecord;
import com.caresync.repository.PatientRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PatientRecordService {
    
    private final PatientRecordRepository patientRecordRepository;
    
    public PatientRecord saveRecord(PatientRecord record) {
        return patientRecordRepository.save(record);
    }
    
    public List<PatientRecord> getPatientRecords(UUID userId) {
        return patientRecordRepository.findByUserId(userId);
    }
    
    public List<PatientRecord> getTriageList() {
        // Triage implies risk level attention (1) or critical (2)
        return patientRecordRepository.findByRiskLevelGreaterThanEqual(1);
    }
}
