package com.caresync.dto;

import lombok.Builder;
import lombok.Data;
import java.time.LocalDateTime;

@Data
@Builder
public class PatientOverviewDto {
    private Double riskProbability;
    private String riskLevel;
    private LocalDateTime lastAssessedAt;
    private Integer healthPercentage;
    private Integer medicationAdherence;
    private AppointmentDto nextAppointment;
    private TodayMedicationsDto todayMedications;
    private LatestVitalsDto latestVitals;

    @Data
    @Builder
    public static class AppointmentDto {
        private String doctorName;
        private LocalDateTime scheduledAt;
    }

    @Data
    @Builder
    public static class TodayMedicationsDto {
        private Integer total;
        private Integer taken;
        private Integer missed;
        private java.util.Map<String, java.util.List<String>> slots;
    }

    @Data
    @Builder
    public static class LatestVitalsDto {
        private Integer trestbps;
        private Integer chol;
        private Integer glucose;
        private Integer thalach;
        private LocalDateTime recordedAt;
    }
}
