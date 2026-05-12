package com.caresync.vitals;

import com.caresync.vitals.dto.VitalsDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/vitals")
@RequiredArgsConstructor
@Tag(name = "Patient Vitals", description = "Endpoints for managing and analyzing patient vitals")
public class VitalsController {

    private final VitalsService vitalsService;

    @Operation(summary = "Submit Patient Vitals", description = "Records vitals and triggers an asynchronous ML risk assessment.")
    @ApiResponses(value = {
            @ApiResponse(responseCode = "202", description = "Vitals accepted and ML processing started",
                    content = @Content(mediaType = "application/json",
                    schema = @Schema(example = "{\"vitalsId\": \"uuid\", \"status\": \"Processing background risk assessment\", \"riskLevel\": \"PENDING\"}"))),
            @ApiResponse(responseCode = "400", description = "Invalid input (e.g. out of bounds values)", content = @Content)
    })
    @PutMapping("/{id}")
    public ResponseEntity<?> updateVitals(@PathVariable java.util.UUID id, @RequestBody VitalsDto request) {
        request.setIsPreview(false);
        PatientVitals updated = vitalsService.updateVitals(id, request);
        Map<String, Object> resp = new java.util.HashMap<>();
        resp.put("vitalsId", updated.getId());
        resp.put("status", "Updated");
        resp.put("riskLevel", updated.getRiskLevel());
        return ResponseEntity.ok(resp);
    }

    @PostMapping
    public ResponseEntity<?> addVitals(@RequestBody VitalsDto request) {
        if (Boolean.TRUE.equals(request.getIsPreview())) {
            double score = 0.15;
            score += request.getTrestbps() != null && request.getTrestbps() > 130 ? 0.2 : 0;
            score += request.getChol() != null && request.getChol() > 220 ? 0.2 : 0;
            score += request.getThalach() != null && request.getThalach() < 110 ? 0.15 : 0;
            score += request.getOldpeak() != null ? Math.min(request.getOldpeak().doubleValue() / 10, 0.2) : 0;
            String level = score >= 0.65 ? "CRITICAL" : score >= 0.35 ? "MODERATE" : "LOW";
            Map<String, Object> preview = new java.util.HashMap<>();
            preview.put("riskProbability", Math.min(score, 0.95));
            preview.put("riskLevel", level);
            return ResponseEntity.ok(preview);
        }

        PatientVitals savedVitals = vitalsService.addVitals(request);
        
        Map<String, Object> resp = new java.util.HashMap<>();
        resp.put("vitalsId", savedVitals.getId());
        resp.put("status", "Processing background risk assessment");
        resp.put("riskLevel", savedVitals.getRiskLevel());
        return ResponseEntity.accepted().body(resp);
    }
}
