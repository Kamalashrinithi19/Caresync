package com.caresync.auth.dto;

import com.caresync.user.Gender;
import com.caresync.user.Role;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDate;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {
    @NotBlank(message = "Full name is required")
    private String fullName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String email;

    @NotBlank(message = "Password is required")
    private String password;

    @NotNull(message = "Role is required")
    private Role role;

    private Gender gender;
    
    private LocalDate dateOfBirth;

    private String governmentId;

    // Doctor specific
    private String licenseId;
    private String specialization;
    private String department;
    private Integer yearsExp;

    // Patient specific
    private String bloodGroup;
    private String emergencyContactName;
    private String emergencyContactPhone;

    private String allergies;
    private String chronicConditions;
}
