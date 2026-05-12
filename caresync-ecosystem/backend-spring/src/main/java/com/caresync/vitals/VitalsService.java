package com.caresync.vitals;

import com.caresync.audit.AuditService;
import com.caresync.ml.MlServiceClient;
import com.caresync.ml.dto.VitalsRequest;
import com.caresync.notification.SseService;
import com.caresync.risk.RiskAssessment;
import com.caresync.risk.RiskRepository;
import com.caresync.user.Patient;
import com.caresync.user.PatientRepository;
import com.caresync.user.User;
import com.caresync.user.UserRepository;
import com.caresync.vitals.dto.VitalsDto;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;
import java.util.Map;
import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class VitalsService {

    private final VitalsRepository vitalsRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;
    private final RiskRepository riskRepository;
    private final MlServiceClient mlServiceClient;
    private final AuditService auditService;
    private final SseService sseService;
    private final ObjectMapper objectMapper;

    @Transactional
    public PatientVitals updateVitals(java.util.UUID vitalsId, VitalsDto dto) {
        PatientVitals vitals = vitalsRepository.findById(vitalsId).orElseThrow();
        if (dto.getTrestbps() != null) vitals.setTrestbps(dto.getTrestbps());
        if (dto.getChol() != null) vitals.setChol(dto.getChol());
        if (dto.getThalach() != null) vitals.setThalach(dto.getThalach());
        if (dto.getOldpeak() != null) vitals.setOldpeak(dto.getOldpeak());
        if (dto.getFbs() != null) vitals.setFbs(dto.getFbs());
        if (dto.getCp() != null) vitals.setCp(dto.getCp());
        if (dto.getExang() != null) vitals.setExang(dto.getExang());
        if (dto.getSlope() != null) vitals.setSlope(dto.getSlope());
        if (dto.getCa() != null) vitals.setCa(dto.getCa());
        if (dto.getThal() != null) vitals.setThal(dto.getThal());
        if (dto.getGlucose() != null) vitals.setGlucose(dto.getGlucose());
        if (dto.getHeight() != null) vitals.setHeight(dto.getHeight());
        if (dto.getWeight() != null) vitals.setWeight(dto.getWeight());
        return vitalsRepository.save(vitals);
    }

    @Transactional
    public PatientVitals addVitals(VitalsDto dto) {
        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User currentUser = userRepository.findByEmail(currentUserEmail).orElseThrow();
        UUID patientId = dto.getPatientId() != null ? dto.getPatientId() : currentUser.getId();
        Patient patient = patientRepository.findById(patientId).orElseThrow();

        PatientVitals vitals = PatientVitals.builder()
                .patient(patient)
                .recordedBy(currentUser)
                .age(dto.getAge() != null ? dto.getAge() : 40)
                .sex(dto.getSex() != null ? dto.getSex() : (short) 1)
                .cp(dto.getCp() != null ? dto.getCp() : (short) 0)
                .trestbps(dto.getTrestbps() != null ? dto.getTrestbps() : 120)
                .chol(dto.getChol() != null ? dto.getChol() : 200)
                .fbs(dto.getFbs() != null ? dto.getFbs() : (short) 0)
                .restecg(dto.getRestecg() != null ? dto.getRestecg() : (short) 0)
                .thalach(dto.getThalach() != null ? dto.getThalach() : 150)
                .exang(dto.getExang() != null ? dto.getExang() : (short) 0)
                .oldpeak(dto.getOldpeak() != null ? dto.getOldpeak() : java.math.BigDecimal.ZERO)
                .slope(dto.getSlope() != null ? dto.getSlope() : (short) 1)
                .ca(dto.getCa() != null ? dto.getCa() : (short) 0)
                .thal(dto.getThal() != null ? dto.getThal() : (short) 2)
                .glucose(dto.getGlucose())
                .height(dto.getHeight())
                .weight(dto.getWeight())
                .notes(dto.getNotes())
                .readingDate(java.time.LocalDate.now())
                .riskLevel("PENDING") // Initial state
                .build();

        PatientVitals savedVitals = vitalsRepository.save(vitals);

        // Map to VitalsRequest for ML Service
        VitalsRequest mlRequest = VitalsRequest.builder()
                .vitalsId(savedVitals.getId())
                .age(savedVitals.getAge())
                .sex(savedVitals.getSex())
                .cp(savedVitals.getCp())
                .trestbps(savedVitals.getTrestbps())
                .chol(savedVitals.getChol())
                .fbs(savedVitals.getFbs())
                .restecg(savedVitals.getRestecg())
                .thalach(savedVitals.getThalach())
                .exang(savedVitals.getExang())
                .oldpeak(savedVitals.getOldpeak())
                .slope(savedVitals.getSlope())
                .ca(savedVitals.getCa())
                .thal(savedVitals.getThal())
                .build();

        // Async ML Call
        mlServiceClient.predictAsync(mlRequest).thenAccept(riskResponse -> {
            try {
                // Determine previous risk level for audit
                String prevRisk = riskRepository.findFirstByPatientIdOrderByAssessedAtDesc(patient.getId())
                        .map(RiskAssessment::getRiskLevel)
                        .orElse("NONE");

                // Update Vitals record with inline risk
                savedVitals.setRiskLevel(riskResponse.getRiskLevel());
                savedVitals.setPredictionConfidence(riskResponse.getRiskProbability());
                vitalsRepository.save(savedVitals);

                // Save Risk Assessment Record
                RiskAssessment assessment = RiskAssessment.builder()
                        .patient(patient)
                        .vitals(savedVitals)
                        .riskProbability(riskResponse.getRiskProbability())
                        .riskLevel(riskResponse.getRiskLevel())
                        .prediction(riskResponse.getPrediction() != null ? riskResponse.getPrediction().shortValue() : null)
                        .explanation(objectMapper.writeValueAsString(riskResponse.getExplanation()))
                        .modelVersion("RF-v1.0")
                        .build();
                riskRepository.save(assessment);

                // Log Audit
                auditService.logAction(currentUser, "VITAL_ADDED", patient, prevRisk, riskResponse.getRiskLevel(), "{\"vitalsId\": \"" + savedVitals.getId() + "\"}");

                // Notify Frontend via SSE
                sseService.sendRiskUpdate(patient.getId(), Map.of(
                        "vitalsId", savedVitals.getId(),
                        "newRiskLevel", riskResponse.getRiskLevel(),
                        "predictionConfidence", riskResponse.getRiskProbability()
                ));

            } catch (Exception e) {
                log.error("Failed to process async ML response: {}", e.getMessage());
            }
        });

        return savedVitals;
    }

    @Transactional(readOnly = true)
    public List<PatientVitals> getVitalsForPatient(UUID patientId) {
        return vitalsRepository.findByPatientIdOrderByRecordedAtDesc(patientId);
    }

    @Transactional(readOnly = true)
    public PatientVitals getLatestVitalsForPatient(UUID patientId) {
        return vitalsRepository.findFirstByPatientIdOrderByRecordedAtDesc(patientId).orElse(null);
    }
}
