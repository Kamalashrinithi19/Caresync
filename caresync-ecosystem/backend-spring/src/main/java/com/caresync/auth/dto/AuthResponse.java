package com.caresync.auth.dto;

import com.caresync.user.Role;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class AuthResponse {
    private java.util.UUID id;
    private String careId;
    private String fullName;
    private Role role;
    private String token;
    private String avatarSeed;
}
