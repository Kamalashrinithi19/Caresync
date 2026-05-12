package com.caresync.user;

import com.caresync.auth.CustomUserDetails;
import com.caresync.risk.RiskAssessment;
import com.caresync.risk.RiskRepository;
import com.caresync.report.ReportRepository;
import com.caresync.vitals.VitalsRepository;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import com.caresync.vitals.PatientVitals;
import com.caresync.user.Doctor;
import com.caresync.user.Patient;
import com.caresync.user.DoctorRepository;
import com.caresync.user.PatientRepository;
import com.caresync.user.User;

import java.time.LocalDateTime;
import java.time.Period;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/doctor")
@RequiredArgsConstructor
@Tag(name = "Doctor Dashboard", description = "Endpoints for doctor specific views and aggregated statistics")
public class DoctorController {

    private final PatientRepository patientRepository;
    private final RiskRepository riskRepository;
    private final DoctorRepository doctorRepository;
    private final VitalsRepository vitalsRepository;
    private final ReportRepository reportRepository;
    private final com.caresync.medication.PrescriptionRepository prescriptionRepository;

    @GetMapping("/me")
    public ResponseEntity<?> getMe() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User user = userDetails.getUser();
        Doctor doctor = doctorRepository.findById(user.getId()).orElse(null);
        Map<String, Object> resp = new HashMap<>();
        resp.put("name", user.getFullName());
        resp.put("careId", user.getCareId() != null ? user.getCareId() : "");
        resp.put("licenseId", doctor != null && doctor.getLicenseId() != null ? doctor.getLicenseId() : "");
        resp.put("specialization", doctor != null && doctor.getSpecialization() != null ? doctor.getSpecialization() : "");
        resp.put("department", doctor != null && doctor.getDepartment() != null ? doctor.getDepartment() : "");
        return ResponseEntity.ok(resp);
    }

    @Operation(summary = "Get Doctor Dashboard", description = "Retrieves aggregated patient statistics and their latest ML risk assessments")
    @GetMapping("/dashboard")
    public ResponseEntity<?> getDashboard(@org.springframework.web.bind.annotation.RequestParam(required = false) String search) {
        List<Patient> patients;
        if (search != null && !search.isBlank()) {
            patients = patientRepository.findByFullNameContainingIgnoreCaseOrCareIdContainingIgnoreCase(search, search);
        } else {
            patients = patientRepository.findAll();
        }
        
        List<Map<String, Object>> patientData = patients.stream().map(patient -> {
            RiskAssessment latestRisk = riskRepository.findFirstByPatientIdOrderByAssessedAtDesc(patient.getId()).orElse(null);
            PatientVitals latestVitals = vitalsRepository.findFirstByPatientIdOrderByRecordedAtDesc(patient.getId()).orElse(null);

            Map<String, Object> response = new HashMap<>();
            response.put("id", patient.getId());
            response.put("patientId", patient.getId());
            response.put("careId", patient.getCareId());
            response.put("name", patient.getFullName());
            response.put("fullName", patient.getFullName());
            response.put("age", patient.getDateOfBirth() != null ? Period.between(patient.getDateOfBirth(), java.time.LocalDate.now()).getYears() : 0);
            response.put("gender", patient.getGender() != null ? patient.getGender().name() : "UNKNOWN");
            response.put("avatarSeed", patient.getProfileSeed() != null ? patient.getProfileSeed() : "");
            response.put("riskProbability", latestRisk != null && latestRisk.getRiskProbability() != null ? latestRisk.getRiskProbability() : 0.0);
            response.put("riskLevel", latestRisk != null && latestRisk.getRiskLevel() != null ? latestRisk.getRiskLevel() : "LOW");
            response.put("lastAssessedAt", latestRisk != null && latestRisk.getAssessedAt() != null ? latestRisk.getAssessedAt() : LocalDateTime.now());
            
            // Calculate Health Percentage
            double healthScore = 85.0; // Default
            if (latestVitals != null) {
                healthScore = new com.caresync.service.HealthScoreService().calculateHealthPercentage(latestVitals);
            }
            response.put("healthPercentage", Math.round(healthScore));
            response.put("topFactor", latestRisk != null && latestRisk.getExplanation() != null ? "ML Insight" : "Latest vitals");
            return response;
        }).collect(Collectors.toList());

        long criticalCount = patientData.stream().filter(p -> "CRITICAL".equals(p.get("riskLevel"))).count();
        long moderateCount = patientData.stream().filter(p -> "MODERATE".equals(p.get("riskLevel"))).count();
        long lowCount = patientData.stream().filter(p -> "LOW".equals(p.get("riskLevel"))).count();

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", patients.size());
        stats.put("critical", criticalCount);
        stats.put("moderate", moderateCount);
        stats.put("low", lowCount);

        Map<String, Object> result = new HashMap<>();
        result.put("stats", stats);
        result.put("patients", patientData);

        return ResponseEntity.ok(result);
    }

    @GetMapping("/patients/{patientId}")
    public ResponseEntity<?> getPatientDetails(@PathVariable java.util.UUID patientId) {
        Patient patient = patientRepository.findById(patientId).orElse(null);
        if (patient == null) {
            return ResponseEntity.notFound().build();
        }

        RiskAssessment latestRisk = riskRepository.findFirstByPatientIdOrderByAssessedAtDesc(patientId).orElse(null);
        List<com.caresync.vitals.PatientVitals> vitals = vitalsRepository.findByPatientIdOrderByRecordedAtDesc(patientId);
        
        // Custom Health Score
        double healthScore = 85.0;
        if (!vitals.isEmpty()) {
            healthScore = new com.caresync.service.HealthScoreService().calculateHealthPercentage(vitals.get(0));
        }

        List<Map<String, Object>> reports = reportRepository.findByPatientIdOrderByUploadedAtDesc(patientId)
                .stream()
                .map(r -> {
                    Map<String, Object> map = new HashMap<>();
                    map.put("id", r.getId());
                    map.put("fileName", r.getFileName() == null ? "" : r.getFileName());
                    map.put("fileUrl", r.getFilePath() == null ? "" : r.getFilePath());
                    map.put("uploadedAt", r.getUploadedAt());
                    return map;
                })
                .collect(Collectors.toList());

        Map<String, Object> details = new HashMap<>();
        details.put("patientId", patient.getId());
        details.put("id", patient.getId());
        details.put("fullName", patient.getFullName());
        details.put("name", patient.getFullName());
        details.put("careId", patient.getCareId());
        details.put("age", patient.getDateOfBirth() != null ? Period.between(patient.getDateOfBirth(), java.time.LocalDate.now()).getYears() : 0);
        details.put("gender", patient.getGender() != null ? patient.getGender().name() : "UNKNOWN");
        details.put("bloodGroup", patient.getBloodGroup() != null ? patient.getBloodGroup() : "");
        details.put("riskLevel", latestRisk != null ? latestRisk.getRiskLevel() : "LOW");
        details.put("riskProbability", latestRisk != null && latestRisk.getRiskProbability() != null ? latestRisk.getRiskProbability() : java.math.BigDecimal.ZERO);
        details.put("healthPercentage", Math.round(healthScore));
        details.put("featureImportance", Map.of(
            "ca", 0.25, "thal", 0.20, "cp", 0.15,
            "thalach", 0.12, "oldpeak", 0.10, "trestbps", 0.08
        ));
        // latestVitals for PatientOverviewTab
        if (!vitals.isEmpty()) {
            com.caresync.vitals.PatientVitals lv = vitals.get(0);
            Map<String, Object> lvMap = new HashMap<>();
            lvMap.put("trestbps", lv.getTrestbps());
            lvMap.put("chol", lv.getChol());
            lvMap.put("thalach", lv.getThalach());
            lvMap.put("glucose", lv.getGlucose());
            lvMap.put("height", lv.getHeight());
            lvMap.put("weight", lv.getWeight());
            lvMap.put("thal", lv.getThal());
            details.put("latestVitals", lvMap);
        }
        details.put("vitals", vitals.stream().map(v -> {
            Map<String, Object> vMap = new HashMap<>();
            vMap.put("recordedAt", v.getRecordedAt());
            vMap.put("trestbps", v.getTrestbps() == null ? 0 : v.getTrestbps());
            vMap.put("chol", v.getChol() == null ? 0 : v.getChol());
            vMap.put("thalach", v.getThalach() == null ? 0 : v.getThalach());
            vMap.put("glucose", v.getGlucose() == null ? 0 : v.getGlucose());
            vMap.put("height", v.getHeight());
            vMap.put("weight", v.getWeight());
            return vMap;
        }).collect(Collectors.toList()));
        details.put("reports", reports);
        details.put("medications", prescriptionRepository.findByPatientId(patientId).stream().map(p -> {
            Map<String, Object> m = new HashMap<>();
            m.put("name", p.getMedication().getName());
            m.put("dosage", p.getDosageQty());
            m.put("slot", p.getTimeSlot() != null ? p.getTimeSlot().name() : "N/A");
            return m;
        }).collect(Collectors.toList()));

        return ResponseEntity.ok(details);
    }

    @GetMapping("/patients/{patientId}/vitals-history")
    public ResponseEntity<?> getPatientVitalsHistory(@PathVariable java.util.UUID patientId) {
        List<com.caresync.vitals.PatientVitals> vitals = vitalsRepository.findByPatientIdOrderByRecordedAtDesc(patientId);
        
        return ResponseEntity.ok(vitals.stream().map(v -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", v.getId());
            map.put("trestbps", v.getTrestbps());
            map.put("chol", v.getChol());
            map.put("thalach", v.getThalach());
            map.put("oldpeak", v.getOldpeak());
            map.put("glucose", v.getGlucose());
            map.put("riskLevel", v.getRiskLevel());
            map.put("riskProbability", v.getPredictionConfidence());
            map.put("assessedAt", v.getRecordedAt()); 
            return map;
        }).collect(Collectors.toList()));
    }

    @GetMapping("/patients/{patientId}/prescriptions")
    public ResponseEntity<?> getPatientPrescriptions(@PathVariable java.util.UUID patientId) {
        List<com.caresync.medication.Prescription> prescriptions = prescriptionRepository.findByPatientId(patientId);
        
        return ResponseEntity.ok(prescriptions.stream().map(p -> {
            Map<String, Object> map = new HashMap<>();
            map.put("id", p.getId());
            map.put("medicationName", p.getMedication().getName());
            map.put("dosage", p.getDosageQty());
            map.put("slot", p.getTimeSlot() != null ? p.getTimeSlot().name() : "N/A");
            map.put("endDate", p.getEndDate() != null ? p.getEndDate().toString() : java.time.LocalDate.now().plusMonths(1).toString());
            return map;
        }).collect(Collectors.toList()));
    }

    @PostMapping("/availability")
    public ResponseEntity<?> updateAvailability(@RequestBody Map<String, String> hours) {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        Doctor doctor = doctorRepository.findById(userDetails.getUser().getId()).orElseThrow();
        
        doctor.setOpeningTime(hours.get("openingTime"));
        doctor.setClosingTime(hours.get("closingTime"));
        doctorRepository.save(doctor);
        
        Map<String, String> res = new HashMap<>();
        res.put("message", "Availability updated");
        return ResponseEntity.ok(res);
    }
}
