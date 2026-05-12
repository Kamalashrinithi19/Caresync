package com.caresync.service;

import com.caresync.entity.AccessGrant;
import com.caresync.repository.AccessGrantRepository;
import com.caresync.user.Doctor;
import com.caresync.user.DoctorRepository;
import com.caresync.user.PatientRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AccessGrantService {

    private final AccessGrantRepository accessGrantRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final com.caresync.notification.SseService sseService;

    public Map<String, Object> requestAccess(UUID patientId, String doctorLicenseNumber) {
        Doctor doctor = doctorRepository.findByLicenseId(doctorLicenseNumber)
                .orElseThrow(() -> new IllegalArgumentException("Doctor license ID not found"));

        if (accessGrantRepository.existsByPatientIdAndDoctorIdAndStatus(patientId, doctor.getId(), AccessGrant.GrantStatus.APPROVED)) {
            return Map.of("message", "Access already approved", "status", "APPROVED");
        }

        if (accessGrantRepository.existsByPatientIdAndDoctorIdAndStatus(patientId, doctor.getId(), AccessGrant.GrantStatus.PENDING)) {
            return Map.of("message", "Access request is already pending", "status", "PENDING");
        }

        AccessGrant grant = new AccessGrant();
        grant.setPatientId(patientId);
        grant.setDoctorLicenseNumber(doctorLicenseNumber);
        grant.setDoctorId(doctor.getId());
        grant.setStatus(AccessGrant.GrantStatus.PENDING);

        AccessGrant saved = accessGrantRepository.save(grant);
        sseService.sendConnectionRequest(
                doctor.getId(),
                Map.of(
                        "requestId", saved.getId(),
                        "patientId", patientId,
                        "doctorId", doctor.getId(),
                        "doctorLicenseNumber", doctorLicenseNumber,
                        "status", saved.getStatus().name()
                )
        );
        return Map.of("message", "Access request submitted", "status", "PENDING", "requestId", saved.getId());
    }

    public List<Map<String, Object>> getPendingRequestsForDoctor(UUID doctorId) {
        return accessGrantRepository.findByDoctorIdAndStatusOrderByCreatedAtDesc(doctorId, AccessGrant.GrantStatus.PENDING)
                .stream()
                .map(grant -> {
                    String patientName = patientRepository.findById(grant.getPatientId()).map(p -> p.getFullName()).orElse("Unknown Patient");
                    String patientCareId = patientRepository.findById(grant.getPatientId()).map(p -> p.getCareId()).orElse("");
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("requestId", grant.getId());
                    m.put("patientId", grant.getPatientId());
                    m.put("patientName", patientName);
                    m.put("patientCareId", patientCareId);
                    m.put("doctorId", grant.getDoctorId());
                    m.put("doctorLicenseNumber", grant.getDoctorLicenseNumber() == null ? "" : grant.getDoctorLicenseNumber());
                    m.put("status", grant.getStatus().name());
                    m.put("createdAt", grant.getCreatedAt());
                    return m;
                })
                .collect(Collectors.toList());
    }

    public List<Map<String, Object>> getRequestsForPatient(UUID patientId) {
        return accessGrantRepository.findByPatientIdOrderByCreatedAtDesc(patientId)
                .stream()
                .map(grant -> {
                    Doctor doctor = doctorRepository.findById(grant.getDoctorId()).orElse(null);
                    Map<String, Object> m = new java.util.HashMap<>();
                    m.put("requestId", grant.getId());
                    m.put("doctorId", grant.getDoctorId());
                    m.put("doctorName", doctor != null ? doctor.getFullName() : "Unknown Doctor");
                    m.put("doctorLicenseNumber", grant.getDoctorLicenseNumber() == null ? "" : grant.getDoctorLicenseNumber());
                    m.put("status", grant.getStatus().name());
                    m.put("createdAt", grant.getCreatedAt());
                    return m;
                })
                .collect(Collectors.toList());
    }

    public Map<String, Object> approveRequest(UUID requestId, UUID doctorId) {
        AccessGrant grant = accessGrantRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Request not found"));
        if (!grant.getDoctorId().equals(doctorId)) {
            throw new IllegalArgumentException("Doctor is not authorized for this request");
        }
        grant.setStatus(AccessGrant.GrantStatus.APPROVED);
        AccessGrant saved = accessGrantRepository.save(grant);
        return Map.of("requestId", saved.getId(), "status", saved.getStatus().name());
    }

    public Map<String, Object> rejectRequest(UUID requestId, UUID doctorId) {
        AccessGrant grant = accessGrantRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Request not found"));
        if (!grant.getDoctorId().equals(doctorId)) {
            throw new IllegalArgumentException("Doctor is not authorized for this request");
        }
        grant.setStatus(AccessGrant.GrantStatus.REJECTED);
        AccessGrant saved = accessGrantRepository.save(grant);
        return Map.of("requestId", saved.getId(), "status", saved.getStatus().name());
    }

    public Map<String, Object> revokeByPatient(UUID requestId, UUID patientId) {
        AccessGrant grant = accessGrantRepository.findById(requestId)
                .orElseThrow(() -> new IllegalArgumentException("Request not found"));
        if (!grant.getPatientId().equals(patientId)) {
            throw new IllegalArgumentException("Patient is not authorized for this request");
        }
        grant.setStatus(AccessGrant.GrantStatus.REJECTED);
        AccessGrant saved = accessGrantRepository.save(grant);
        return Map.of("requestId", saved.getId(), "status", saved.getStatus().name());
    }

    public List<Map<String, Object>> getApprovedDoctorsForPatient(UUID patientId) {
        return accessGrantRepository.findByPatientIdOrderByCreatedAtDesc(patientId)
                .stream()
                .filter(grant -> grant.getStatus() == AccessGrant.GrantStatus.APPROVED)
                .map(grant -> {
                    Doctor doctor = doctorRepository.findById(grant.getDoctorId()).orElse(null);
                    Map<String, Object> map = new java.util.HashMap<>();
                    map.put("id", grant.getId());
                    map.put("doctorId", grant.getDoctorId());
                    map.put("name", doctor != null ? doctor.getFullName() : "Unknown Doctor");
                    map.put("licenseId", doctor != null && doctor.getLicenseId() != null ? doctor.getLicenseId() : "");
                    map.put("specialization", doctor != null && doctor.getSpecialization() != null ? doctor.getSpecialization() : "");
                    map.put("department", doctor != null && doctor.getDepartment() != null ? doctor.getDepartment() : "");
                    map.put("openingTime", doctor != null ? doctor.getOpeningTime() : "");
                    map.put("closingTime", doctor != null ? doctor.getClosingTime() : "");
                    map.put("connectedSince", grant.getCreatedAt());
                    return map;
                })
                .collect(Collectors.toList());
    }

    public boolean hasAccess(UUID doctorId, UUID patientId) {
        return accessGrantRepository.existsByPatientIdAndDoctorIdAndStatus(patientId, doctorId, AccessGrant.GrantStatus.APPROVED);
    }
}
