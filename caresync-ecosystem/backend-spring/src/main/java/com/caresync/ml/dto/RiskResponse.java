package com.caresync.ml.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RiskResponse {
    private BigDecimal riskProbability;
    private String riskLevel;
    private Integer prediction;
    private Map<String, Object> explanation;
}
