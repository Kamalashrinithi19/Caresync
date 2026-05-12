package com.caresync.medication;

import com.caresync.auth.CustomUserDetails;
import com.caresync.user.Patient;
import com.caresync.user.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class MedicationLogController {

    private final MedicationLogRepository medicationLogRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final PatientRepository patientRepository;

    @PostMapping("/medication-logs")
    public ResponseEntity<?> logMedication(@RequestBody Map<String, Object> request) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Patient patient = patientRepository.findById(userDetails.getUser().getId()).orElseThrow();
        
        java.util.UUID prescriptionId = java.util.UUID.fromString((String) request.get("prescriptionId"));
        Prescription prescription = prescriptionRepository.findById(prescriptionId).orElseThrow();
        
        MedicationLog log = MedicationLog.builder()
                .patient(patient)
                .prescription(prescription)
                .logDate(LocalDate.parse((String) request.get("date")))
                .timeSlot(prescription.getTimeSlot())
                .status(LogStatus.valueOf((String) request.get("status")))
                .build();
        
        medicationLogRepository.save(log);
        return ResponseEntity.ok(Map.of("message", "Log saved"));
    }

    @GetMapping("/patients/me/medication-logs")
    public ResponseEntity<?> getMyLogs(@RequestParam String date) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<MedicationLog> logs = medicationLogRepository.findByPatientIdAndLogDate(userDetails.getUser().getId(), LocalDate.parse(date));
        
        return ResponseEntity.ok(logs.stream().map(l -> {
            Map<String, Object> m = new java.util.HashMap<>();
            m.put("prescriptionId", l.getPrescription().getId());
            m.put("status", l.getStatus().name());
            m.put("loggedAt", l.getLoggedAt());
            return m;
        }).collect(Collectors.toList()));
    }
}
