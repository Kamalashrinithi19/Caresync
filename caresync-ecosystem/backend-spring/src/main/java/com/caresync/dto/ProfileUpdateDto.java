package com.caresync.dto;

import lombok.Data;
import java.time.LocalDate;

@Data
public class ProfileUpdateDto {
    private String fullName;
    private LocalDate dateOfBirth;
    private String gender;
    private String bloodGroup;
    private String phone;
    private String city;
    private Boolean isBloodDonor;
    private Boolean isOrganDonor;
    private String emergencyName;
    private String emergencyRelationship;
    private String emergencyPhone;
}
