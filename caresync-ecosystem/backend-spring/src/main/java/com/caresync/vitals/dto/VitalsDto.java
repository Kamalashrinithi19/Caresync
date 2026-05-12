package com.caresync.vitals.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.util.UUID;

@Data
public class VitalsDto {

    private UUID patientId;

    private Boolean isPreview;

    @Min(1) @Max(120) private Integer age;
    @Min(0) @Max(1) private Short sex;
    @Min(0) @Max(3) private Short cp;
    @Min(60) @Max(250) private Integer trestbps;
    @Min(100) @Max(600) private Integer chol;
    @Min(0) @Max(1) private Short fbs;
    @Min(0) @Max(2) private Short restecg;
    @Min(50) @Max(250) private Integer thalach;
    @Min(0) @Max(1) private Short exang;
    private BigDecimal oldpeak;
    @Min(0) @Max(2) private Short slope;
    @Min(0) @Max(3) private Short ca;
    @Min(1) @Max(3) private Short thal;

    private Integer glucose;
    private BigDecimal height;
    private BigDecimal weight;

    private String notes;
}
