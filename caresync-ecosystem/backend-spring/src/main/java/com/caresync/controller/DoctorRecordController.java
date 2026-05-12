package com.caresync.controller;

import com.caresync.entity.PatientRecord;
import com.caresync.repository.PatientRecordRepository;
import com.caresync.auth.CustomUserDetails;
import com.caresync.service.AccessGrantService;
import com.caresync.service.PatientRecordService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/clinical/doctor")
public class DoctorRecordController {
    @Autowired
    PatientRecordService patientRecordService;

    @Autowired
    AccessGrantService accessGrantService;

    @Autowired
    PatientRecordRepository patientRecordRepository;

    @GetMapping("/triage")
    public ResponseEntity<List<PatientRecord>> getTriageList() {
        return ResponseEntity.ok(patientRecordService.getTriageList());
    }

    @GetMapping("/patient-profile/{id}")
    public ResponseEntity<?> getPatientProfile(@PathVariable java.util.UUID id) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        if (!accessGrantService.hasAccess(userDetails.getUser().getId(), id)) {
            return ResponseEntity.status(403).body("Access Denied");
        }
        // Logic to return profile - for now simplified
        return ResponseEntity.ok("Patient Profile Data for " + id);
    }

    @PostMapping("/verify/{recordId}")
    public ResponseEntity<?> verifyRecord(@PathVariable java.util.UUID recordId) {
        return patientRecordRepository.findById(recordId)
                .map(record -> {
                    record.setIsDoctorVerified(true);
                    patientRecordRepository.save(record);
                    return ResponseEntity.ok().body("Record verified");
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
