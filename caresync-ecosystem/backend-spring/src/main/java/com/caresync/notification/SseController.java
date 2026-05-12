package com.caresync.notification;

import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.util.UUID;

@RestController
@RequestMapping("/api/notifications")
@RequiredArgsConstructor
@Tag(name = "Notifications", description = "Server-Sent Events (SSE) for real-time frontend updates")
public class SseController {

    private final SseService sseService;

    @Operation(summary = "Subscribe to Risk Updates", description = "Opens a Server-Sent Events stream for a specific patient to receive async ML risk updates.")
    @GetMapping(value = "/subscribe/{patientId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribe(@PathVariable UUID patientId) {
        return sseService.createEmitter(patientId);
    }

    @Operation(summary = "Subscribe to Doctor Notifications", description = "Opens a Server-Sent Events stream for doctor connection requests.")
    @GetMapping(value = "/subscribe/doctor/{doctorId}", produces = MediaType.TEXT_EVENT_STREAM_VALUE)
    public SseEmitter subscribeDoctor(@PathVariable UUID doctorId) {
        return sseService.createDoctorEmitter(doctorId);
    }
}
