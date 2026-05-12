package com.caresync.report;

import com.caresync.auth.CustomUserDetails;
import com.caresync.user.Patient;
import com.caresync.user.PatientRepository;
import com.caresync.user.User;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import java.util.stream.Collectors;

@RestController
@RequiredArgsConstructor
public class ReportController {

    private final ReportRepository reportRepository;
    private final PatientRepository patientRepository;

    @Value("${app.upload-dir:uploads/reports}")
    private String uploadDir;

    @GetMapping("/api/patients/me/reports")
    public ResponseEntity<?> getMyReports() {
        User user = currentUser();
        return ResponseEntity.ok(reportRepository.findByPatientIdOrderByUploadedAtDesc(user.getId())
                .stream()
                .map(this::toResponse)
                .collect(Collectors.toList()));
    }

    @PostMapping("/api/reports")
    public ResponseEntity<?> uploadReport(
            @RequestParam("file") MultipartFile file,
            @RequestParam(value = "name", required = false) String name,
            @RequestParam(value = "specialty", required = false) String specialty
    ) throws IOException {
        User user = currentUser();
        Patient patient = patientRepository.findById(user.getId()).orElseThrow();
        String extension = StringUtils.getFilenameExtension(file.getOriginalFilename());
        String safeExtension = extension == null ? "bin" : extension.toLowerCase(Locale.ROOT);
        if (!List.of("pdf", "jpg", "jpeg", "png").contains(safeExtension)) {
            return ResponseEntity.badRequest().body(Map.of("message", "Only PDF, JPG, JPEG, and PNG reports are supported."));
        }

        Path directory = Path.of(uploadDir).toAbsolutePath().normalize();
        Files.createDirectories(directory);
        String storedName = UUID.randomUUID() + "." + safeExtension;
        Path target = directory.resolve(storedName).normalize();
        file.transferTo(target);

        String displayName = StringUtils.hasText(name) ? name : file.getOriginalFilename();
        Report report = Report.builder()
                .patient(patient)
                .uploadedBy(user)
                .fileName(displayName)
                .filePath("/api/reports/files/" + storedName)
                .fileType(safeExtension.equals("pdf") ? "PDF" : safeExtension.equals("png") ? "PNG" : "JPG")
                .specialty(StringUtils.hasText(specialty) ? specialty : "Other")
                .isPinned(false)
                .uploadedAt(LocalDateTime.now())
                .build();

        return ResponseEntity.ok(toResponse(reportRepository.save(report)));
    }

    @PutMapping("/api/reports/{id}/pin")
    public ResponseEntity<?> togglePin(@PathVariable UUID id) {
        Report report = reportRepository.findById(id).orElseThrow();
        report.setIsPinned(!Boolean.TRUE.equals(report.getIsPinned()));
        return ResponseEntity.ok(toResponse(reportRepository.save(report)));
    }

    @DeleteMapping("/api/reports/{id}")
    public ResponseEntity<?> deleteReport(@PathVariable UUID id) {
        reportRepository.deleteById(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/api/reports/files/{fileName}")
    public ResponseEntity<Resource> getReportFile(@PathVariable String fileName) throws IOException {
        Path file = Path.of(uploadDir).toAbsolutePath().normalize().resolve(fileName).normalize();
        Resource resource = new UrlResource(file.toUri());
        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }
        String contentType = Files.probeContentType(file);
        return ResponseEntity.ok()
                .contentType(MediaType.parseMediaType(contentType != null ? contentType : MediaType.APPLICATION_OCTET_STREAM_VALUE))
                .body(resource);
    }

    private User currentUser() {
        CustomUserDetails userDetails = (CustomUserDetails) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        return userDetails.getUser();
    }

    private Map<String, Object> toResponse(Report report) {
        Map<String, Object> response = new HashMap<>();
        response.put("id", report.getId());
        response.put("fileName", report.getFileName());
        response.put("fileType", report.getFileType());
        response.put("fileUrl", report.getFilePath());
        response.put("specialty", report.getSpecialty() != null ? report.getSpecialty() : "Other");
        response.put("uploadedAt", report.getUploadedAt());
        response.put("uploadedBy", report.getUploadedBy() != null ? report.getUploadedBy().getFullName() : "CareSync");
        response.put("isPinned", Boolean.TRUE.equals(report.getIsPinned()));
        return response;
    }
}
