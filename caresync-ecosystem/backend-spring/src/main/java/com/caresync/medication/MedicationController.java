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
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/patients/me")
@RequiredArgsConstructor
public class MedicationController {

    private final PrescriptionRepository prescriptionRepository;
    private final MedicationRepository medicationRepository;
    private final PatientRepository patientRepository;

    @GetMapping("/prescriptions")
    public ResponseEntity<?> getMyPrescriptions() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<Prescription> prescriptions = prescriptionRepository.findByPatientId(userDetails.getUser().getId());
        
        return ResponseEntity.ok(prescriptions.stream().map(p -> Map.of(
                "id", p.getId(),
                "medicationName", p.getMedication().getName(),
                "dosage", p.getDosageQty(),
                "doctorName", p.getDoctor() != null ? p.getDoctor().getFullName() : "Self",
                "slot", p.getTimeSlot() != null ? p.getTimeSlot().name() : "N/A"
        )).collect(Collectors.toList()));
    }

    @PostMapping("/prescriptions")
    public ResponseEntity<?> addPrescription(@RequestBody Map<String, Object> request) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Patient patient = patientRepository.findById(userDetails.getUser().getId()).orElseThrow();

        // Create Medication if not exists or just use name
        String medName = (String) request.get("medicationName");
        Medication medication = medicationRepository.findAll().stream()
                .filter(m -> m.getName().equalsIgnoreCase(medName))
                .findFirst()
                .orElseGet(() -> medicationRepository.save(Medication.builder()
                        .name(medName)
                        .dosage((String) request.get("dosage"))
                        .createdBy(userDetails.getUser())
                        .build()));

        TimeSlot slot;
        try {
            slot = TimeSlot.valueOf(((String) request.get("slot")).toUpperCase());
        } catch (Exception e) {
            slot = TimeSlot.MORNING; // Default fallback
        }

        Prescription prescription = Prescription.builder()
                .patient(patient)
                .medication(medication)
                .timeSlot(slot)
                .dosageQty((String) request.get("dosage"))
                .startDate(LocalDate.now())
                .isActive(true)
                .build();
        
        prescriptionRepository.save(prescription);
        Map<String, String> resp = new java.util.HashMap<>();
        resp.put("message", "Medication added successfully");
        return ResponseEntity.ok(resp);
    }
    
    @DeleteMapping("/prescriptions/{id}")
    public ResponseEntity<?> deletePrescription(@PathVariable UUID id) {
        prescriptionRepository.deleteById(id);
        Map<String, String> resp = new java.util.HashMap<>();
        resp.put("message", "Medication removed");
        return ResponseEntity.ok(resp);
    }
}
