package com.platform.auth.controller;

import com.platform.auth.dto.AuthDto;
import com.platform.auth.entity.User;
import com.platform.auth.entity.UserStatus;
import com.platform.auth.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Auth endpoints for all roles")
public class AuthController {

    private final AuthService authService;

    /* ── Public ─────────────────────────────────────────────────────── */

    @PostMapping("/login")
    public ResponseEntity<AuthDto.AuthResponse> login(@Valid @RequestBody AuthDto.LoginRequest req) {
        return ResponseEntity.ok(authService.login(req));
    }

    @PostMapping("/register/student")
    public ResponseEntity<AuthDto.AuthResponse> registerStudent(@Valid @RequestBody AuthDto.StudentRegisterRequest req) {
        return ResponseEntity.ok(authService.registerStudent(req));
    }

    @PostMapping("/register/trainer")
    public ResponseEntity<AuthDto.AuthResponse> registerTrainer(@Valid @RequestBody AuthDto.TrainerRegisterRequest req) {
        return ResponseEntity.ok(authService.registerTrainer(req));
    }

    @PostMapping("/register")
    public ResponseEntity<AuthDto.AuthResponse> register(@Valid @RequestBody AuthDto.RegisterRequest req) {
        return ResponseEntity.ok(authService.register(req));
    }

    @PostMapping("/refresh")
    public ResponseEntity<AuthDto.AuthResponse> refresh(@Valid @RequestBody AuthDto.RefreshTokenRequest req) {
        return ResponseEntity.ok(authService.refreshToken(req));
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<Map<String, String>> forgotPassword(@Valid @RequestBody AuthDto.ForgotPasswordRequest req) {
        return ResponseEntity.ok(Map.of("message", "Password reset link sent to " + req.getEmail()));
    }

    /* ── Authenticated ───────────────────────────────────────────────── */

    @PutMapping("/change-password")
    public ResponseEntity<Map<String, String>> changePassword(
            @RequestHeader("X-Auth-User") String email,
            @Valid @RequestBody AuthDto.ChangePasswordRequest req) {
        authService.changePassword(email, req);
        return ResponseEntity.ok(Map.of("message", "Password changed successfully"));
    }

    /* ── Admin ───────────────────────────────────────────────────────── */

    @GetMapping("/trainers/pending")
    @Operation(summary = "List pending trainers")
    public ResponseEntity<List<User>> getPendingTrainers() {
        return ResponseEntity.ok(authService.getPendingTrainers());
    }

    @GetMapping("/trainers/all")
    @Operation(summary = "List all approved trainers")
    public ResponseEntity<List<User>> getAllTrainers() {
        return ResponseEntity.ok(authService.getAllApprovedTrainers());
    }

    @GetMapping("/students/all")
    @Operation(summary = "List all students")
    public ResponseEntity<List<User>> getAllStudents() {
        return ResponseEntity.ok(authService.getAllStudents());
    }

    @GetMapping("/users/all")
    @Operation(summary = "List all users")
    public ResponseEntity<List<User>> getAllUsers() {
        return ResponseEntity.ok(authService.getAllUsers());
    }

    @PatchMapping("/trainers/{id}/approve")
    public ResponseEntity<Map<String, String>> approveTrainer(
            @PathVariable Long id,
            @RequestBody AuthDto.ApproveTrainerRequest req) {
        authService.approveTrainer(id, req);
        return ResponseEntity.ok(Map.of("message", "Trainer " + req.getAction().toLowerCase() + "d"));
    }

    @PatchMapping("/users/{id}/status")
    public ResponseEntity<Map<String, String>> setUserStatus(
            @PathVariable Long id, @RequestParam UserStatus status) {
        authService.setUserStatus(id, status);
        return ResponseEntity.ok(Map.of("message", "User status updated to " + status));
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, String>> health() {
        return ResponseEntity.ok(Map.of("status", "UP", "service", "auth-service"));
    }
}
