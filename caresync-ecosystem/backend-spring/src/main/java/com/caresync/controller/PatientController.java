package com.caresync.controller;

import com.caresync.dto.MessageResponse;
import com.caresync.entity.PatientRecord;
import com.caresync.auth.CustomUserDetails;
import com.caresync.service.AccessGrantService;
import com.caresync.service.PatientRecordService;
import com.caresync.user.Patient;
import com.caresync.user.PatientRepository;
import com.caresync.vitals.PatientVitals;
import com.caresync.vitals.VitalsService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;
import java.util.HashMap;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/patients")
public class PatientController {
    @Autowired
    PatientRecordService patientRecordService;

    @Autowired
    AccessGrantService accessGrantService;

    @Autowired
    com.caresync.service.MLClientService mlClientService;

    @Autowired
    com.caresync.service.PatientService patientService;

    @Autowired
    PatientRepository patientRepository;

    @Autowired
    VitalsService vitalsService;

    @GetMapping("/me")
    public ResponseEntity<?> getMe() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        com.caresync.user.User user = userDetails.getUser();
        Patient patient = patientRepository.findById(user.getId()).orElse(null);
        com.caresync.risk.RiskAssessment latestRisk = patientService.getLatestRisk(user.getId());
        String riskLevel = latestRisk != null ? latestRisk.getRiskLevel() : "LOW";
        Map<String, Object> resp = new HashMap<>();
        resp.put("name", user.getFullName());
        resp.put("careId", user.getCareId() != null ? user.getCareId() : "");
        resp.put("role", user.getRole().name());
        resp.put("gender", user.getGender() != null ? user.getGender().name() : "UNKNOWN");
        resp.put("bloodGroup", patient != null && patient.getBloodGroup() != null ? patient.getBloodGroup() : "");
        resp.put("riskLevel", riskLevel);
        return ResponseEntity.ok(resp);
    }

    @GetMapping("/me/profile")
    public ResponseEntity<?> getMyProfile() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        com.caresync.user.User user = userDetails.getUser();
        Patient patient = patientRepository.findById(user.getId()).orElse(null);
        Map<String, Object> profile = new HashMap<>();
        profile.put("id", user.getId());
        profile.put("name", user.getFullName());
        profile.put("fullName", user.getFullName());
        profile.put("careId", user.getCareId() != null ? user.getCareId() : "");
        profile.put("email", user.getEmail());
        profile.put("role", user.getRole().name());
        profile.put("gender", user.getGender() != null ? user.getGender().name() : "UNKNOWN");
        profile.put("dateOfBirth", user.getDateOfBirth());
        profile.put("phone", user.getPhone());
        profile.put("city", user.getCity());
        profile.put("bloodGroup", patient != null && patient.getBloodGroup() != null ? patient.getBloodGroup() : "");
        profile.put("isBloodDonor", patient != null && patient.getIsBloodDonor());
        profile.put("isOrganDonor", patient != null && patient.getIsOrganDonor());
        profile.put("emergencyName", patient != null && patient.getEmergencyContactName() != null ? patient.getEmergencyContactName() : "");
        profile.put("emergencyRelationship", patient != null && patient.getEmergencyContactRelationship() != null ? patient.getEmergencyContactRelationship() : "");
        profile.put("emergencyPhone", patient != null && patient.getEmergencyContactPhone() != null ? patient.getEmergencyContactPhone() : "");
        profile.put("allergies", patient != null && patient.getAllergies() != null ? patient.getAllergies() : "");
        profile.put("chronicConditions", patient != null && patient.getChronicConditions() != null ? patient.getChronicConditions() : "");
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/me/profile")
    @org.springframework.security.access.prepost.PreAuthorize("hasRole('PATIENT')")
    public ResponseEntity<?> updateMyProfile(@RequestBody com.caresync.dto.ProfileUpdateDto dto) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        patientService.updateProfile(userDetails.getUser().getId(), dto);
        return ResponseEntity.ok(new MessageResponse("Profile updated successfully"));
    }

    @GetMapping("/me/overview")
    public ResponseEntity<com.caresync.dto.PatientOverviewDto> getMyOverview() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(patientService.getOverview(userDetails.getUser().getId()));
    }

    @GetMapping("/me/vitals")
    public ResponseEntity<?> getMyVitals() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<Map<String, Object>> vitals = vitalsService.getVitalsForPatient(userDetails.getUser().getId())
                .stream()
                .map(this::toVitalsResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(vitals);
    }

    @GetMapping("/me/vitals/latest")
    public ResponseEntity<?> getMyLatestVitals() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        PatientVitals latest = vitalsService.getLatestVitalsForPatient(userDetails.getUser().getId());
        if (latest == null) {
            return ResponseEntity.ok(null);
        }
        return ResponseEntity.ok(toVitalsResponse(latest));
    }

    @PostMapping("/record")
    public ResponseEntity<PatientRecord> addRecord(@RequestBody PatientRecord record) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        record.setUserId(userDetails.getUser().getId());
        record.setIsClinicalEntry(false);
        
        // Enrich with ML risk assessment
        mlClientService.enrichRecordWithRisk(record);
        
        return ResponseEntity.ok(patientRecordService.saveRecord(record));
    }

    @PostMapping("/grant-access")
    public ResponseEntity<?> grantAccess(@RequestParam String licenseNumber) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        try {
            accessGrantService.requestAccess(userDetails.getUser().getId(), licenseNumber);
            return ResponseEntity.ok(new MessageResponse("Access request submitted"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @GetMapping("/records")
    public ResponseEntity<List<PatientRecord>> getMyRecords() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(patientRecordService.getPatientRecords(userDetails.getUser().getId()));
    }

    @GetMapping("/me/doctors")
    public ResponseEntity<?> getMyDoctors() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(accessGrantService.getApprovedDoctorsForPatient(userDetails.getUser().getId()));
    }

    private Map<String, Object> toVitalsResponse(PatientVitals vitals) {
        Map<String, Object> response = new HashMap<>();
        response.put("id", vitals.getId());
        response.put("trestbps", vitals.getTrestbps());
        response.put("chol", vitals.getChol());
        response.put("thalach", vitals.getThalach());
        response.put("oldpeak", vitals.getOldpeak());
        response.put("fbs", vitals.getFbs());
        response.put("recordedAt", vitals.getRecordedAt());
        response.put("riskProbability", vitals.getPredictionConfidence() != null ? vitals.getPredictionConfidence() : 0);
        response.put("riskLevel", vitals.getRiskLevel() != null ? vitals.getRiskLevel() : "PENDING");
        response.put("loggedBy", vitals.getRecordedBy() != null ? vitals.getRecordedBy().getFullName() : "CareSync");
        return response;
    }
}
