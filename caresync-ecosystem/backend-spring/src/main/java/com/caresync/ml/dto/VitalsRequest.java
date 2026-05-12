package com.caresync.ml.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class VitalsRequest {
    private UUID vitalsId;
    private Integer age;
    private Short sex;
    private Short cp;
    private Integer trestbps;
    private Integer chol;
    private Short fbs;
    private Short restecg;
    private Integer thalach;
    private Short exang;
    private BigDecimal oldpeak;
    private Short slope;
    private Short ca;
    private Short thal;
}
