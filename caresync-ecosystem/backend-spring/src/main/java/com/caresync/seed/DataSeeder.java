package com.caresync.seed;

import com.caresync.medication.Medication;
import com.caresync.medication.MedicationRepository;
import com.caresync.medication.Prescription;
import com.caresync.medication.PrescriptionRepository;
import com.caresync.medication.TimeSlot;
import com.caresync.risk.RiskAssessment;
import com.caresync.risk.RiskRepository;
import com.caresync.user.*;
import com.caresync.vitals.PatientVitals;
import com.caresync.vitals.VitalsRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Component
@ConditionalOnProperty(prefix = "caresync.seed", name = "demo-data", havingValue = "true")
@RequiredArgsConstructor
public class DataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final PatientRepository patientRepository;
    private final DoctorRepository doctorRepository;
    private final VitalsRepository vitalsRepository;
    private final RiskRepository riskRepository;
    private final MedicationRepository medicationRepository;
    private final PrescriptionRepository prescriptionRepository;
    private final PasswordEncoder passwordEncoder;

    @Value("${caresync.seed.demo-user-password:}")
    private String demoUserPassword;

    @Override
    public void run(String... args) throws Exception {
        if (demoUserPassword.isBlank()) {
            throw new IllegalStateException(
                    "Set CARESYNC_DEMO_USER_PASSWORD when demo data seeding is enabled");
        }

        // 1. Create Doctor Shaheer
        Doctor shaheer = doctorRepository.findByLicenseId("LIC12345").orElseGet(() -> {
            Doctor d = new Doctor();
            d.setEmail("shaheer@caresync.com");
            d.setFullName("Dr. Shaheer");
            d.setPasswordHash(passwordEncoder.encode(demoUserPassword));
            d.setRole(Role.DOCTOR);
            d.setCareId("DOC-SHAHEER");
            d.setLicenseId("LIC12345");
            d.setSpecialization("Cardiologist");
            d.setDepartment("Cardiology");
            d.setOpeningTime("09:00 AM");
            d.setClosingTime("06:00 PM");
            return doctorRepository.save(d);
        });

        // 2. Create Patient Theo
        if (userRepository.findByEmail("theo@caresync.com").isEmpty()) {
            Patient theo = new Patient();
            theo.setEmail("theo@caresync.com");
            theo.setFullName("Theo James");
            theo.setPasswordHash(passwordEncoder.encode(demoUserPassword));
            theo.setRole(Role.PATIENT);
            theo.setCareId("PAT-THEO");
            theo.setDateOfBirth(LocalDate.of(1985, 5, 20));
            theo.setGender(Gender.MALE);
            patientRepository.save(theo);

            // Add history for Theo
            seedVitals(theo);
        }

        // 3. Create Patient Kate and link with Shaheer
        User kateUser = userRepository.findByEmail("kate@caresync.com").orElseGet(() -> {
            Patient kate = new Patient();
            kate.setEmail("kate@caresync.com");
            kate.setFullName("Kate Williams");
            kate.setPasswordHash(passwordEncoder.encode(demoUserPassword));
            kate.setRole(Role.PATIENT);
            kate.setCareId("PAT-KATE");
            kate.setDateOfBirth(LocalDate.of(1992, 8, 12));
            kate.setGender(Gender.FEMALE);
            return patientRepository.save(kate);
        });

        if (kateUser instanceof Patient) {
            Patient pKate = (Patient) kateUser;
            if (pKate.getAssignedDoctor() == null) {
                pKate.setAssignedDoctor(shaheer);
                patientRepository.save(pKate);
            }
        }
    }

    private void seedVitals(Patient patient) {
        for (int i = 0; i < 5; i++) {
            PatientVitals vitals = PatientVitals.builder()
                    .patient(patient)
                    .recordedBy(patient)
                    .age(40)
                    .sex((short) 1)
                    .cp((short) 0)
                    .trestbps(120 + i * 5)
                    .chol(200 + i * 10)
                    .fbs((short) 0)
                    .restecg((short) 0)
                    .thalach(150 - i * 5)
                    .exang((short) 0)
                    .oldpeak(new BigDecimal("1.0"))
                    .slope((short) 1)
                    .ca((short) 0)
                    .thal((short) 2)
                    .glucose(90 + i * 2)
                    .height(new BigDecimal("180"))
                    .weight(new BigDecimal("75"))
                    .recordedAt(LocalDateTime.now().minusDays(i * 2))
                    .riskLevel(i % 2 == 0 ? "LOW" : "MODERATE")
                    .predictionConfidence(new BigDecimal("0.15"))
                    .build();
            vitalsRepository.save(vitals);
            
            RiskAssessment risk = RiskAssessment.builder()
                    .patient(patient)
                    .vitals(vitals)
                    .riskLevel(vitals.getRiskLevel())
                    .riskProbability(new BigDecimal("0.15"))
                    .assessedAt(vitals.getRecordedAt())
                    .build();
            riskRepository.save(risk);
        }
        
        // Add some medication
        Medication med = medicationRepository.findByName("Aspirin").orElseGet(() -> {
            Medication m = Medication.builder()
                    .name("Aspirin")
                    .dosage("100mg")
                    .createdBy(patient)
                    .build();
            return medicationRepository.save(m);
        });
        
        Prescription pres = Prescription.builder()
                .patient(patient)
                .medication(med)
                .dosageQty("100mg")
                .timeSlot(TimeSlot.MORNING)
                .startDate(LocalDate.now())
                .isActive(true)
                .build();
        prescriptionRepository.save(pres);
    }
}
