package com.caresync.user;

import lombok.RequiredArgsConstructor;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.time.Year;

@Service
@RequiredArgsConstructor
public class CareIdGeneratorService {

    private final JdbcTemplate jdbcTemplate;

    public String generateCareId(Role role) {
        String year = String.valueOf(Year.now().getValue());
        
        return switch (role) {
            case PATIENT -> {
                Long seq = jdbcTemplate.queryForObject("SELECT nextval('care_id_seq_patient')", Long.class);
                yield String.format("CS-%s-P%04d", year, seq);
            }
            case DOCTOR -> {
                Long seq = jdbcTemplate.queryForObject("SELECT nextval('care_id_seq_doctor')", Long.class);
                yield String.format("CS-%s-D%04d", year, seq);
            }
            case ADMIN -> {
                Long seq = jdbcTemplate.queryForObject("SELECT nextval('care_id_seq_admin')", Long.class);
                yield String.format("CS-%s-A%04d", year, seq);
            }
        };
    }
}
