package com.caresync.appointment;

import org.springframework.data.jpa.repository.JpaRepository;
import java.util.List;
import java.util.UUID;
import java.time.LocalDateTime;

public interface AppointmentRepository extends JpaRepository<Appointment, UUID> {
    List<Appointment> findByPatientIdOrderByScheduledAtAsc(UUID patientId);
    List<Appointment> findByDoctorIdOrderByScheduledAtAsc(UUID doctorId);
    List<Appointment> findByPatientIdAndScheduledAtAfterOrderByScheduledAtAsc(UUID patientId, LocalDateTime now);
}
