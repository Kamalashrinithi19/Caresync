package com.caresync.appointment;

import com.caresync.auth.CustomUserDetails;
import com.caresync.user.Patient;
import com.caresync.user.PatientRepository;
import com.caresync.user.User;
import com.caresync.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AppointmentService {

    private final AppointmentRepository appointmentRepository;
    private final PatientRepository patientRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<Map<String, Object>> getMyAppointments(UUID patientId) {
        return appointmentRepository.findByPatientIdOrderByScheduledAtAsc(patientId)
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList());
    }

    @Transactional
    public Map<String, Object> addAppointment(Map<String, Object> request) {
        String currentUserEmail = SecurityContextHolder.getContext().getAuthentication().getName();
        User currentUser = userRepository.findByEmail(currentUserEmail).orElseThrow();
        Patient patient = patientRepository.findById(currentUser.getId()).orElseThrow();

        Appointment appt = Appointment.builder()
                .patient(patient)
                .title((String) request.get("title"))
                .type((String) request.get("type"))
                .scheduledAt(LocalDateTime.parse((String) request.get("scheduledAt")))
                .status(Appointment.Status.SCHEDULED)
                .build();

        Appointment saved = appointmentRepository.save(appt);
        return toResponse(saved);
    }

    private Map<String, Object> toResponse(Appointment appt) {
        Map<String, Object> response = new java.util.HashMap<>();
        response.put("id", appt.getId());
        response.put("title", appt.getTitle());
        response.put("type", appt.getType());
        response.put("scheduledAt", appt.getScheduledAt());
        response.put("doctorName", appt.getDoctor() != null ? appt.getDoctor().getFullName() : null);
        response.put("status", appt.getStatus());
        return response;
    }
}
