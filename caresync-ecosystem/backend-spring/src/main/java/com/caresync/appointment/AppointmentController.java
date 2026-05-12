package com.caresync.appointment;

import com.caresync.auth.CustomUserDetails;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class AppointmentController {

    private final AppointmentService appointmentService;

    @GetMapping("/patients/me/appointments")
    public ResponseEntity<?> getMyAppointments() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return ResponseEntity.ok(appointmentService.getMyAppointments(userDetails.getUser().getId()));
    }

    @PostMapping("/appointments")
    public ResponseEntity<?> addAppointment(@RequestBody Map<String, Object> request) {
        return ResponseEntity.ok(appointmentService.addAppointment(request));
    }
}
