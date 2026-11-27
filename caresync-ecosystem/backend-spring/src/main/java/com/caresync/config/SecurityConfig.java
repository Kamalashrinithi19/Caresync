package com.caresync.config;

import com.caresync.auth.CustomUserDetailsService;
import com.caresync.auth.JwtFilter;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import java.util.Arrays;
import java.util.List;

@Configuration
@EnableWebSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private final JwtFilter jwtFilter;
    private final CustomUserDetailsService userDetailsService;

    @Value("${app.cors.allowed-origins}")
    private String corsAllowedOrigins;

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {
        http
            .cors(cors -> cors.configurationSource(corsConfigurationSource()))
            .csrf(AbstractHttpConfigurer::disable)
            .authorizeHttpRequests(auth -> auth
                .requestMatchers("/api/auth/signin", "/api/auth/signup", "/api/auth/refresh").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/reports/files/**").permitAll()
                .requestMatchers("/v3/api-docs/**", "/swagger-ui/**", "/swagger-ui.html").permitAll()
                
                // Patient endpoints
                .requestMatchers(HttpMethod.GET, "/api/patients/{id}/**").hasAnyRole("PATIENT", "DOCTOR")
                .requestMatchers(HttpMethod.PUT, "/api/patients/{id}/vitals").hasAnyRole("PATIENT")
                .requestMatchers(HttpMethod.POST, "/api/access-grants/request").hasRole("PATIENT")
                .requestMatchers(HttpMethod.GET, "/api/access-grants/my-requests").hasRole("PATIENT")
                .requestMatchers(HttpMethod.GET, "/api/access-grants/pending").hasAnyRole("DOCTOR", "PATIENT")
                .requestMatchers(HttpMethod.GET, "/api/access-grants/my-doctors").hasRole("PATIENT")
                .requestMatchers(HttpMethod.POST, "/api/access-grants/*/approve").hasRole("DOCTOR")
                .requestMatchers(HttpMethod.POST, "/api/access-grants/*/reject").hasRole("DOCTOR")
                .requestMatchers(HttpMethod.DELETE, "/api/access-grants/*/revoke").hasRole("PATIENT")

                // Doctor endpoints
                .requestMatchers("/api/doctor/**").hasRole("DOCTOR")
                .requestMatchers(HttpMethod.POST, "/api/vitals").hasAnyRole("DOCTOR", "PATIENT")
                .requestMatchers(HttpMethod.PUT, "/api/vitals/**").hasAnyRole("DOCTOR", "PATIENT")
                .requestMatchers("/api/risk/**").hasAnyRole("DOCTOR", "PATIENT")

                // Admin endpoints
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                .requestMatchers(HttpMethod.POST, "/api/medications").hasRole("ADMIN")
                
                .anyRequest().authenticated()
            )
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authenticationProvider(authenticationProvider())
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService);
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }
    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(Arrays.stream(corsAllowedOrigins.split(","))
                .map(String::trim)
                .filter(origin -> !origin.isEmpty())
                .toList());
        configuration.setAllowedMethods(Arrays.asList("GET", "POST", "PUT", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }
}
