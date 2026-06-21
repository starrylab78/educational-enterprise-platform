package com.platform.enrollment.controller;

import com.platform.enrollment.dto.EnrollmentDto;
import com.platform.enrollment.entity.EnrollmentStatus;
import com.platform.enrollment.service.EnrollmentService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/enrollments")
@RequiredArgsConstructor
@Tag(name = "Enrollment Management")
public class EnrollmentController {

    private final EnrollmentService enrollmentService;

    @GetMapping
    public ResponseEntity<List<EnrollmentDto.EnrollmentResponse>> getAll() {
        return ResponseEntity.ok(enrollmentService.getAll());
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<List<EnrollmentDto.EnrollmentResponse>> getByStudent(@PathVariable Long studentId) {
        return ResponseEntity.ok(enrollmentService.getByStudent(studentId));
    }

    @GetMapping("/course/{courseId}")
    public ResponseEntity<List<EnrollmentDto.EnrollmentResponse>> getByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(enrollmentService.getByCourse(courseId));
    }

    @GetMapping("/batch/{batchId}")
    public ResponseEntity<List<EnrollmentDto.EnrollmentResponse>> getByBatch(@PathVariable Long batchId) {
        return ResponseEntity.ok(enrollmentService.getByBatch(batchId));
    }

    @PostMapping
    public ResponseEntity<EnrollmentDto.EnrollmentResponse> enroll(
            @Valid @RequestBody EnrollmentDto.EnrollRequest req) {
        return ResponseEntity.ok(enrollmentService.enroll(req));
    }

    @PostMapping("/bulk")
    public ResponseEntity<List<EnrollmentDto.EnrollmentResponse>> bulkEnroll(
            @Valid @RequestBody EnrollmentDto.BulkEnrollRequest req) {
        return ResponseEntity.ok(enrollmentService.bulkEnroll(req));
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<EnrollmentDto.EnrollmentResponse> updateStatus(
            @PathVariable Long id,
            @RequestParam EnrollmentStatus status) {
        return ResponseEntity.ok(enrollmentService.updateStatus(id, status));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        enrollmentService.deleteEnrollment(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/stats")
    public ResponseEntity<EnrollmentDto.EnrollmentStats> getStats() {
        return ResponseEntity.ok(enrollmentService.getStats());
    }

    @GetMapping("/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("enrollment-service UP");
    }
}
