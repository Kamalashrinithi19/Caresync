package com.caresync.controller;

import com.caresync.auth.CustomUserDetails;
import com.caresync.service.AccessGrantService;
import com.caresync.user.Role;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/access-grants")
@RequiredArgsConstructor
public class AccessGrantController {

    private final AccessGrantService accessGrantService;

    @PostMapping("/request")
    public ResponseEntity<?> request(@RequestBody Map<String, String> payload) {
        CustomUserDetails userDetails = currentUser();
        if (userDetails.getUser().getRole() != Role.PATIENT) {
            return ResponseEntity.status(403).body(Map.of("message", "Only patients can request access"));
        }
        String doctorLicenseNumber = payload.getOrDefault("doctorLicenseNumber", payload.getOrDefault("licenseId", "")).trim();
        if (doctorLicenseNumber.isEmpty()) {
            return ResponseEntity.badRequest().body(Map.of("message", "doctorLicenseNumber is required"));
        }
        try {
            return ResponseEntity.ok(accessGrantService.requestAccess(userDetails.getUser().getId(), doctorLicenseNumber));
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @GetMapping("/pending")
    public ResponseEntity<?> pending() {
        CustomUserDetails userDetails = currentUser();
        if (userDetails.getUser().getRole() == Role.DOCTOR) {
            return ResponseEntity.ok(accessGrantService.getPendingRequestsForDoctor(userDetails.getUser().getId()));
        }
        if (userDetails.getUser().getRole() == Role.PATIENT) {
            return ResponseEntity.ok(accessGrantService.getRequestsForPatient(userDetails.getUser().getId())
                    .stream()
                    .filter(r -> "PENDING".equals(String.valueOf(r.get("status"))))
                    .toList());
        }
        return ResponseEntity.status(403).body(Map.of("message", "Unsupported role"));
    }

    @GetMapping("/my-requests")
    public ResponseEntity<?> myRequests() {
        CustomUserDetails userDetails = currentUser();
        if (userDetails.getUser().getRole() != Role.PATIENT) {
            return ResponseEntity.status(403).body(Map.of("message", "Only patients can view their requests"));
        }
        return ResponseEntity.ok(accessGrantService.getRequestsForPatient(userDetails.getUser().getId()));
    }

    @PostMapping("/{requestId}/approve")
    public ResponseEntity<?> approve(@PathVariable UUID requestId) {
        CustomUserDetails userDetails = currentUser();
        if (userDetails.getUser().getRole() != Role.DOCTOR) {
            return ResponseEntity.status(403).body(Map.of("message", "Only doctors can approve requests"));
        }
        try {
            return ResponseEntity.ok(accessGrantService.approveRequest(requestId, userDetails.getUser().getId()));
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @PostMapping("/{requestId}/reject")
    public ResponseEntity<?> reject(@PathVariable UUID requestId) {
        CustomUserDetails userDetails = currentUser();
        if (userDetails.getUser().getRole() != Role.DOCTOR) {
            return ResponseEntity.status(403).body(Map.of("message", "Only doctors can reject requests"));
        }
        try {
            return ResponseEntity.ok(accessGrantService.rejectRequest(requestId, userDetails.getUser().getId()));
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @DeleteMapping("/{requestId}/revoke")
    public ResponseEntity<?> revoke(@PathVariable UUID requestId) {
        CustomUserDetails userDetails = currentUser();
        if (userDetails.getUser().getRole() != Role.PATIENT) {
            return ResponseEntity.status(403).body(Map.of("message", "Only patients can revoke requests"));
        }
        try {
            return ResponseEntity.ok(accessGrantService.revokeByPatient(requestId, userDetails.getUser().getId()));
        } catch (Exception ex) {
            return ResponseEntity.badRequest().body(Map.of("message", ex.getMessage()));
        }
    }

    @GetMapping("/my-doctors")
    public ResponseEntity<?> myDoctors() {
        CustomUserDetails userDetails = currentUser();
        if (userDetails.getUser().getRole() != Role.PATIENT) {
            return ResponseEntity.status(403).body(Map.of("message", "Only patients can view connected doctors"));
        }
        return ResponseEntity.ok(accessGrantService.getApprovedDoctorsForPatient(userDetails.getUser().getId()));
    }

    private CustomUserDetails currentUser() {
        return (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
    }
}
