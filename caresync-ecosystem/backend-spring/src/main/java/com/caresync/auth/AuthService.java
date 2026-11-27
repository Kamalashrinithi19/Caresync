package com.caresync.auth;

import com.caresync.auth.dto.AuthResponse;
import com.caresync.auth.dto.LoginRequest;
import com.caresync.auth.dto.RegisterRequest;
import com.caresync.user.*;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.http.ResponseCookie;
import org.springframework.stereotype.Service;

import java.time.Duration;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final DoctorRepository doctorRepository;
    private final PatientRepository patientRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final AuthenticationManager authenticationManager;
    private final CareIdGeneratorService careIdGeneratorService;

    @Value("${auth.refresh-cookie.secure:false}")
    private boolean refreshCookieSecure;

    @Value("${auth.refresh-cookie.same-site:Lax}")
    private String refreshCookieSameSite;

    public AuthResponse register(RegisterRequest request, HttpServletResponse response) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new DataIntegrityViolationException("Email already in use");
        }

        String careId = careIdGeneratorService.generateCareId(request.getRole());
        String avatarSeed = request.getFullName().replaceAll("\\s+", "");

        User savedUser;
        if (request.getRole() == Role.DOCTOR) {
            String licenseId = request.getLicenseId() != null && !request.getLicenseId().isBlank()
                    ? request.getLicenseId()
                    : "LIC-" + careId;
            Doctor doctor = Doctor.builder()
                    .careId(careId)
                    .fullName(request.getFullName())
                    .email(request.getEmail())
                    .passwordHash(passwordEncoder.encode(request.getPassword()))
                    .role(Role.DOCTOR)
                    .gender(request.getGender())
                    .dateOfBirth(request.getDateOfBirth())
                    .profileSeed(avatarSeed)
                    .isActive(true)
                    .licenseId(licenseId)
                    .specialization(request.getSpecialization())
                    .department(request.getDepartment())
                    .yearsExp(request.getYearsExp())
                    .governmentId(request.getGovernmentId())
                    .build();
            savedUser = doctorRepository.save(doctor);
        } else if (request.getRole() == Role.PATIENT) {
            Patient patient = Patient.builder()
                    .careId(careId)
                    .fullName(request.getFullName())
                    .email(request.getEmail())
                    .passwordHash(passwordEncoder.encode(request.getPassword()))
                    .role(Role.PATIENT)
                    .gender(request.getGender())
                    .dateOfBirth(request.getDateOfBirth())
                    .profileSeed(avatarSeed)
                    .isActive(true)
                    .bloodGroup(request.getBloodGroup())
                    .emergencyContactName(request.getEmergencyContactName())
                    .emergencyContactPhone(request.getEmergencyContactPhone())
                    .governmentId(request.getGovernmentId())
                    .allergies(request.getAllergies())
                    .chronicConditions(request.getChronicConditions())
                    .build();
            savedUser = patientRepository.save(patient);
        } else {
            User admin = User.builder()
                    .careId(careId)
                    .fullName(request.getFullName())
                    .email(request.getEmail())
                    .passwordHash(passwordEncoder.encode(request.getPassword()))
                    .role(Role.ADMIN)
                    .gender(request.getGender())
                    .dateOfBirth(request.getDateOfBirth())
                    .profileSeed(avatarSeed)
                    .isActive(true)
                    .build();
            savedUser = userRepository.save(admin);
        }

        CustomUserDetails userDetails = new CustomUserDetails(savedUser);
        String jwtToken = jwtUtil.generateToken(userDetails);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);

        setRefreshTokenCookie(response, refreshToken);

        return AuthResponse.builder()
                .id(savedUser.getId())
                .careId(savedUser.getCareId())
                .fullName(savedUser.getFullName())
                .role(savedUser.getRole())
                .token(jwtToken)
                .avatarSeed(savedUser.getProfileSeed())
                .build();
    }

    public AuthResponse login(LoginRequest request, HttpServletResponse response) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(
                        request.getEmail(),
                        request.getPassword()
                )
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        CustomUserDetails userDetails = new CustomUserDetails(user);
        String jwtToken = jwtUtil.generateToken(userDetails);
        String refreshToken = jwtUtil.generateRefreshToken(userDetails);

        setRefreshTokenCookie(response, refreshToken);

        return AuthResponse.builder()
                .id(user.getId())
                .careId(user.getCareId())
                .fullName(user.getFullName())
                .role(user.getRole())
                .token(jwtToken)
                .avatarSeed(user.getProfileSeed())
                .build();
    }

    private void setRefreshTokenCookie(HttpServletResponse response, String refreshToken) {
        ResponseCookie cookie = ResponseCookie.from("refresh_token", refreshToken)
                .httpOnly(true)
                .secure(refreshCookieSecure)
                .sameSite(refreshCookieSameSite)
                .path("/api/auth/refresh")
                .maxAge(Duration.ofDays(7))
                .build();
        response.addHeader("Set-Cookie", cookie.toString());
    }
}
