package com.caresync.ml;

import com.caresync.ml.dto.RiskResponse;
import com.caresync.ml.dto.VitalsRequest;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.util.concurrent.CompletableFuture;

@Slf4j
@Service
@RequiredArgsConstructor
public class MlServiceClient {

    private final WebClient mlWebClient;

    @Async
    public CompletableFuture<RiskResponse> predictAsync(VitalsRequest request) {
        log.info("Sending async prediction request to ML service for Vitals ID: {}", request.getVitalsId());

        return mlWebClient.post()
                .uri("/api/predict")
                .bodyValue(request)
                .retrieve()
                .bodyToMono(RiskResponse.class)
                .onErrorResume(e -> {
                    log.error("Failed to connect to ML service: {}", e.getMessage());
                    return reactor.core.publisher.Mono.just(createFallbackResponse());
                })
                .toFuture();
    }

    private RiskResponse createFallbackResponse() {
        return RiskResponse.builder()
                .riskProbability(BigDecimal.ZERO)
                .riskLevel("UNAVAILABLE")
                .build();
    }
}
