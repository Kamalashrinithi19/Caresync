package com.caresync.service;

import com.caresync.appointment.Appointment;
import com.caresync.dto.PatientOverviewDto;
import com.caresync.medication.MedicationLog;
import com.caresync.risk.RiskAssessment;
import com.caresync.risk.RiskRepository;
import com.caresync.user.Patient;
import com.caresync.user.PatientRepository;
import com.caresync.user.User;
import com.caresync.vitals.PatientVitals;
import com.caresync.vitals.VitalsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PatientService {

    private final PatientRepository patientRepository;
    private final RiskRepository riskRepository;
    private final VitalsRepository vitalsRepository;
    private final com.caresync.appointment.AppointmentRepository appointmentRepository;
    private final com.caresync.medication.PrescriptionRepository prescriptionRepository;
    private final com.caresync.medication.MedicationLogRepository medicationLogRepository;
    private final com.caresync.audit.AuditService auditService;

    public com.caresync.risk.RiskAssessment getLatestRisk(UUID userId) {
        return riskRepository.findFirstByPatientIdOrderByAssessedAtDesc(userId).orElse(null);
    }

    public PatientOverviewDto getOverview(UUID userId) {
        Optional<RiskAssessment> latestRisk = riskRepository.findFirstByPatientIdOrderByAssessedAtDesc(userId);
        Optional<PatientVitals> latestVitals = vitalsRepository.findFirstByPatientIdOrderByRecordedAtDesc(userId);
        
        List<com.caresync.appointment.Appointment> upcomingAppts = appointmentRepository.findByPatientIdAndScheduledAtAfterOrderByScheduledAtAsc(userId, LocalDateTime.now());
        List<com.caresync.medication.Prescription> activeMeds = prescriptionRepository.findByPatientId(userId);
        List<com.caresync.medication.MedicationLog> todayLogs = medicationLogRepository.findByPatientIdAndLogDate(userId, java.time.LocalDate.now());

        // Group medications by slot
        java.util.Map<String, java.util.List<String>> slots = new java.util.HashMap<>();
        slots.put("morning", new java.util.ArrayList<>());
        slots.put("afternoon", new java.util.ArrayList<>());
        slots.put("evening", new java.util.ArrayList<>());
        slots.put("night", new java.util.ArrayList<>());
        
        activeMeds.forEach(p -> {
            String slotKey = p.getTimeSlot().name().toLowerCase();
            if (slots.containsKey(slotKey)) {
                slots.get(slotKey).add(p.getMedication().getName());
            }
        });

        // Custom Health Percentage Calculation
        // Formula: 100 - (Risk Probability * 100)
        double healthPercent = latestRisk.map(r -> 100.0 * (1.0 - r.getRiskProbability().doubleValue())).orElse(85.0);

        return PatientOverviewDto.builder()
                .riskProbability(latestRisk.map(r -> r.getRiskProbability().doubleValue()).orElse(0.0))
                .riskLevel(latestRisk.map(RiskAssessment::getRiskLevel).orElse("LOW"))
                .lastAssessedAt(latestRisk.map(RiskAssessment::getAssessedAt).orElse(LocalDateTime.now()))
                .healthPercentage((int) healthPercent)
                .medicationAdherence(85)
                .nextAppointment(upcomingAppts.isEmpty() ? null : PatientOverviewDto.AppointmentDto.builder()
                        .doctorName(upcomingAppts.get(0).getDoctor().getFullName())
                        .scheduledAt(upcomingAppts.get(0).getScheduledAt())
                        .build())
                .todayMedications(PatientOverviewDto.TodayMedicationsDto.builder()
                        .total(activeMeds.size())
                        .taken((int) todayLogs.stream().filter(l -> l.getStatus() == com.caresync.medication.LogStatus.TAKEN).count())
                        .missed((int) todayLogs.stream().filter(l -> l.getStatus() == com.caresync.medication.LogStatus.MISSED).count())
                        .slots(slots)
                        .build())
                .latestVitals(latestVitals.map(v -> PatientOverviewDto.LatestVitalsDto.builder()
                        .trestbps(v.getTrestbps())
                        .chol(v.getChol())
                        .glucose(v.getGlucose())
                        .thalach(v.getThalach())
                        .recordedAt(v.getRecordedAt())
                        .build()).orElse(null))
                .build();
    }

    @org.springframework.transaction.annotation.Transactional
    public void updateProfile(UUID userId, com.caresync.dto.ProfileUpdateDto dto) {
        Patient patient = patientRepository.findById(userId).orElseThrow();
        User user = patient; // User is the parent

        // Update User fields
        if (dto.getFullName() != null) user.setFullName(dto.getFullName());
        if (dto.getDateOfBirth() != null) user.setDateOfBirth(dto.getDateOfBirth());
        if (dto.getGender() != null) user.setGender(com.caresync.user.Gender.valueOf(dto.getGender().toUpperCase()));
        if (dto.getPhone() != null) user.setPhone(dto.getPhone());
        if (dto.getCity() != null) user.setCity(dto.getCity());

        // Update Patient fields
        if (dto.getBloodGroup() != null) patient.setBloodGroup(dto.getBloodGroup());
        if (dto.getIsBloodDonor() != null) patient.setIsBloodDonor(dto.getIsBloodDonor());
        if (dto.getIsOrganDonor() != null) patient.setIsOrganDonor(dto.getIsOrganDonor());
        if (dto.getEmergencyName() != null) patient.setEmergencyContactName(dto.getEmergencyName());
        if (dto.getEmergencyRelationship() != null) patient.setEmergencyContactRelationship(dto.getEmergencyRelationship());
        if (dto.getEmergencyPhone() != null) patient.setEmergencyContactPhone(dto.getEmergencyPhone());

        patientRepository.save(patient);
        
        // Audit Log
        auditService.logAction(user, "PROFILE_UPDATED", patient, "N/A", "N/A", "{\"fieldsUpdated\": \"multiple\"}");
    }
}
