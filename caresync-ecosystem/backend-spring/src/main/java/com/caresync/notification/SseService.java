package com.caresync.notification;

import org.springframework.stereotype.Service;
import org.springframework.web.servlet.mvc.method.annotation.SseEmitter;

import java.io.IOException;
import java.util.Map;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

@Service
public class SseService {

    private final Map<UUID, SseEmitter> patientEmitters = new ConcurrentHashMap<>();
    private final Map<UUID, SseEmitter> doctorEmitters = new ConcurrentHashMap<>();

    public SseEmitter createEmitter(UUID patientId) {
        // 30 minutes timeout
        SseEmitter emitter = new SseEmitter(1800000L);
        patientEmitters.put(patientId, emitter);

        emitter.onCompletion(() -> patientEmitters.remove(patientId));
        emitter.onTimeout(() -> patientEmitters.remove(patientId));
        emitter.onError((e) -> patientEmitters.remove(patientId));

        return emitter;
    }

    public SseEmitter createDoctorEmitter(UUID doctorId) {
        SseEmitter emitter = new SseEmitter(1800000L);
        doctorEmitters.put(doctorId, emitter);

        emitter.onCompletion(() -> doctorEmitters.remove(doctorId));
        emitter.onTimeout(() -> doctorEmitters.remove(doctorId));
        emitter.onError((e) -> doctorEmitters.remove(doctorId));

        return emitter;
    }

    public void sendRiskUpdate(UUID patientId, Object data) {
        SseEmitter emitter = patientEmitters.get(patientId);
        if (emitter != null) {
            try {
                emitter.send(SseEmitter.event()
                        .name("risk-update")
                        .data(data));
            } catch (IOException e) {
                patientEmitters.remove(patientId);
            }
        }
    }

    public void sendConnectionRequest(UUID doctorId, Object data) {
        SseEmitter emitter = doctorEmitters.get(doctorId);
        if (emitter != null) {
            try {
                emitter.send(SseEmitter.event()
                        .name("connection-request")
                        .data(data));
            } catch (IOException e) {
                doctorEmitters.remove(doctorId);
            }
        }
    }
}
