package com.caresync.controller;

import com.caresync.auth.CustomUserDetails;
import com.caresync.risk.RiskAssessment;
import com.caresync.risk.RiskRepository;
import com.caresync.vitals.PatientVitals;
import com.caresync.vitals.VitalsService;
import com.caresync.ml.MlServiceClient;
import com.caresync.ml.dto.VitalsRequest;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class RiskController {

    private final RiskRepository riskRepository;
    private final VitalsService vitalsService;
    private final MlServiceClient mlServiceClient;

    @GetMapping("/patients/me/risk/latest")
    public ResponseEntity<?> getLatestRisk() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return riskRepository.findFirstByPatientIdOrderByAssessedAtDesc(userDetails.getUser().getId())
                .map(this::toRiskResponse)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.ok(null));
    }

    @GetMapping("/patients/me/risk/history")
    public ResponseEntity<?> getRiskHistory() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        List<Map<String, Object>> history = riskRepository.findByPatientIdOrderByAssessedAtDesc(userDetails.getUser().getId())
                .stream()
                .map(this::toRiskResponse)
                .collect(Collectors.toList());
        return ResponseEntity.ok(history);
    }

    @PostMapping("/risk/rescan/{patientId}")
    public ResponseEntity<?> rescanPatient(@PathVariable UUID patientId) {
        PatientVitals latestVitals = vitalsService.getLatestVitalsForPatient(patientId);
        if (latestVitals == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "No vitals found to rescan"));
        }
        VitalsRequest mlRequest = VitalsRequest.builder()
                .vitalsId(latestVitals.getId())
                .age(latestVitals.getAge())
                .sex(latestVitals.getSex())
                .cp(latestVitals.getCp())
                .trestbps(latestVitals.getTrestbps())
                .chol(latestVitals.getChol())
                .fbs(latestVitals.getFbs())
                .restecg(latestVitals.getRestecg())
                .thalach(latestVitals.getThalach())
                .exang(latestVitals.getExang())
                .oldpeak(latestVitals.getOldpeak())
                .slope(latestVitals.getSlope())
                .ca(latestVitals.getCa())
                .thal(latestVitals.getThal())
                .build();
        mlServiceClient.predictAsync(mlRequest);
        return ResponseEntity.ok(Map.of("message", "Rescan triggered"));
    }

    @PostMapping("/risk/rescan/me")
    public ResponseEntity<?> rescanMe() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        PatientVitals latestVitals = vitalsService.getLatestVitalsForPatient(userDetails.getUser().getId());
        
        if (latestVitals == null) {
            return ResponseEntity.badRequest().body(Map.of("message", "No vitals found to rescan"));
        }

        VitalsRequest mlRequest = VitalsRequest.builder()
                .vitalsId(latestVitals.getId())
                .age(latestVitals.getAge())
                .sex(latestVitals.getSex())
                .cp(latestVitals.getCp())
                .trestbps(latestVitals.getTrestbps())
                .chol(latestVitals.getChol())
                .fbs(latestVitals.getFbs())
                .restecg(latestVitals.getRestecg())
                .thalach(latestVitals.getThalach())
                .exang(latestVitals.getExang())
                .oldpeak(latestVitals.getOldpeak())
                .slope(latestVitals.getSlope())
                .ca(latestVitals.getCa())
                .thal(latestVitals.getThal())
                .build();

        mlServiceClient.predictAsync(mlRequest); // Fire and forget
        
        return ResponseEntity.ok(Map.of("message", "Rescan triggered"));
    }

    private Map<String, Object> toRiskResponse(RiskAssessment risk) {
        Map<String, Object> resp = new HashMap<>();
        resp.put("id", risk.getId());
        resp.put("probability", risk.getRiskProbability());
        resp.put("level", risk.getRiskLevel());
        resp.put("assessedAt", risk.getAssessedAt());
        
        Map<String, Object> vitalsMap = new HashMap<>();
        if (risk.getVitals() != null) {
            PatientVitals v = risk.getVitals();
            vitalsMap.put("trestbps", v.getTrestbps());
            vitalsMap.put("chol", v.getChol());
            vitalsMap.put("thalach", v.getThalach());
            vitalsMap.put("age", v.getAge());
            vitalsMap.put("ca", v.getCa());
            vitalsMap.put("thal", v.getThal());
            vitalsMap.put("oldpeak", v.getOldpeak());
        }
        resp.put("vitals", vitalsMap);
        
        // Mock feature importance for UI
        resp.put("featureImportance", Map.of(
            "ca", 0.25,
            "thal", 0.20,
            "cp", 0.15,
            "thalach", 0.12,
            "oldpeak", 0.10,
            "trestbps", 0.08
        ));
        
        return resp;
    }
}
