package com.caresync.service;

import com.caresync.entity.PatientRecord;
import com.caresync.repository.PatientRecordRepository;
import com.caresync.notification.SseService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import reactor.core.publisher.Mono;

import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class MLClientService {

    private final WebClient.Builder webClientBuilder;
    private final PatientRecordRepository patientRecordRepository;
    private final SseService sseService;
    
    @Value("${ml.service.url:http://localhost:5000}")
    private String mlServiceUrl;

    public void enrichRecordWithRisk(PatientRecord record) {
        try {
            Map<String, Object> requestPayload = new java.util.HashMap<>();
            requestPayload.put("age", record.getAge() != null ? record.getAge() : 30);
            requestPayload.put("sex", 1);
            requestPayload.put("cp", 0);
            requestPayload.put("trestbps", record.getSystolicBP() != null ? record.getSystolicBP() : 120);
            requestPayload.put("chol", record.getGlucose() != null ? record.getGlucose() : 180);
            requestPayload.put("fbs", 0);
            requestPayload.put("restecg", 0);
            requestPayload.put("thalach", 150);
            requestPayload.put("exang", 0);
            requestPayload.put("oldpeak", 1.0);
            requestPayload.put("slope", 1);
            requestPayload.put("ca", 0);
            requestPayload.put("thal", 2);

            // Make async non-blocking call
            webClientBuilder.build()
                .post()
                .uri(mlServiceUrl + "/api/predict")
                .bodyValue(requestPayload)
                .retrieve()
                .bodyToMono(Map.class)
                .onErrorResume(e -> {
                    log.error("Failed to connect to ML service: " + e.getMessage());
                    return Mono.just(Map.of("risk_probability", 0.0, "risk_level", "Unknown"));
                })
                .subscribe(response -> {
                    if (response != null && response.containsKey("risk_probability")) {
                        Double prob = (Double) response.get("risk_probability");
                        record.setRiskScore(prob.floatValue());
                        record.setRiskLevel(prob > 0.7 ? 2 : (prob > 0.4 ? 1 : 0));
                        
                        // Persist updated record with risk analysis
                        patientRecordRepository.save(record);
                        
                        // Push real-time update to UI
                        sseService.sendRiskUpdate(record.getUserId(), record);
                        log.info("Risk assessment complete and saved for record: " + record.getId());
                    }
                });
                
        } catch (Exception e) {
            log.error("Error in MLClientService: ", e);
        }
    }
}
