package com.caresync.service;

import com.caresync.vitals.PatientVitals;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;

@Service
public class HealthScoreService {

    public double calculateHealthPercentage(PatientVitals vitals) {
        if (vitals == null) return 0.0;

        double bmiScore = calculateBmiScore(vitals.getHeight(), vitals.getWeight());
        double bpScore = calculateBpScore(vitals.getTrestbps()); // Assuming trestbps is systolic, and we might need diastolic
        double glucoseScore = calculateGlucoseScore(vitals.getGlucose());
        
        // Age factor: slightly reduce score for very old age if vitals are borderline
        double ageFactor = vitals.getAge() > 60 ? 0.95 : 1.0;

        double totalScore = (bmiScore * 0.35) + (bpScore * 0.35) + (glucoseScore * 0.30);
        
        return Math.max(0, Math.min(100, totalScore * ageFactor));
    }

    private double calculateBmiScore(BigDecimal heightCm, BigDecimal weightKg) {
        if (heightCm == null || weightKg == null || heightCm.doubleValue() == 0) return 70.0;
        
        double heightM = heightCm.doubleValue() / 100.0;
        double bmi = weightKg.doubleValue() / (heightM * heightM);

        if (bmi >= 18.5 && bmi <= 24.9) return 100.0;
        if (bmi < 18.5) return Math.max(0, 100 - (18.5 - bmi) * 10);
        return Math.max(0, 100 - (bmi - 24.9) * 8);
    }

    private double calculateBpScore(Integer systolic) {
        if (systolic == null) return 70.0;
        
        // Ideal systolic is 120
        if (systolic >= 110 && systolic <= 130) return 100.0;
        return Math.max(0, 100 - Math.abs(systolic - 120) * 2.5);
    }

    private double calculateGlucoseScore(Integer glucose) {
        if (glucose == null) return 70.0;
        
        // Ideal fasting glucose is 70-100
        if (glucose >= 70 && glucose <= 100) return 100.0;
        return Math.max(0, 100 - Math.abs(glucose - 85) * 1.5);
    }
}
