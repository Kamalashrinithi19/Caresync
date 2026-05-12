package com.caresync.dto;

import com.caresync.entity.UserRole;
import lombok.Data;
import jakarta.validation.constraints.*;

@Data
public class RegistrationRequest {
    @NotBlank
    @Size(min = 3, max = 50)
    private String name;

    @NotBlank
    @Size(max = 50)
    @Email
    private String email;

    @NotBlank
    @Size(min = 6, max = 100)
    private String password;

    @NotNull
    private UserRole role;

}
