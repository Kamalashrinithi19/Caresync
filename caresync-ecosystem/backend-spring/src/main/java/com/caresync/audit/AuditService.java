package com.caresync.audit;

import com.caresync.user.Patient;
import com.caresync.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuditService {
    private final AuditRepository auditRepository;

    public void logAction(User actor, String action, Patient targetPatient, String prevRisk, String newRisk, String metadata) {
        AuditLog log = AuditLog.builder()
                .actor(actor)
                .action(action)
                .targetPatient(targetPatient)
                .previousRiskLevel(prevRisk)
                .newRiskLevel(newRisk)
                .metadata(metadata)
                .build();
        auditRepository.save(log);
    }
}
