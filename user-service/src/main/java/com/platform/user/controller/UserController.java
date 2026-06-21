package com.platform.user.controller;

import com.platform.user.dto.UserDto;
import com.platform.user.service.UserService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

@RestController
@RequestMapping("/api/users")
@RequiredArgsConstructor
@Tag(name = "User Management", description = "User management endpoints")
public class UserController {

    private final UserService userService;

    @GetMapping
    @Operation(summary = "Get all users with pagination")
    public ResponseEntity<UserDto.PagedUserResponse> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "createdAt") String sortBy,
            @RequestParam(required = false) String search) {
        return ResponseEntity.ok(userService.getAllUsers(page, size, sortBy, search));
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDto.UserResponse> getUserById(@PathVariable Long id) {
        return ResponseEntity.ok(userService.getUserById(id));
    }

    @GetMapping("/email/{email}")
    public ResponseEntity<UserDto.UserResponse> getUserByEmail(@PathVariable String email) {
        return ResponseEntity.ok(userService.getUserByEmail(email));
    }

    @GetMapping("/role/{role}")
    public ResponseEntity<List<UserDto.UserResponse>> getUsersByRole(@PathVariable String role) {
        return ResponseEntity.ok(userService.getUsersByRole(role));
    }

    @GetMapping("/trainers")
    public ResponseEntity<List<UserDto.UserResponse>> getTrainers() {
        return ResponseEntity.ok(userService.getUsersByRole("TRAINER"));
    }

    @GetMapping("/students")
    public ResponseEntity<List<UserDto.UserResponse>> getStudents() {
        return ResponseEntity.ok(userService.getUsersByRole("STUDENT"));
    }

    @GetMapping("/evaluators")
    public ResponseEntity<List<UserDto.UserResponse>> getEvaluators() {
        return ResponseEntity.ok(userService.getUsersByRole("EVALUATOR"));
    }

    @PostMapping
    public ResponseEntity<UserDto.UserResponse> createUser(@Valid @RequestBody UserDto.CreateUserRequest request) {
        return ResponseEntity.ok(userService.createUser(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserDto.UserResponse> updateUser(
            @PathVariable Long id,
            @RequestBody UserDto.UpdateUserRequest request) {
        return ResponseEntity.ok(userService.updateUser(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/bulk-upload")
    @Operation(summary = "Bulk upload students from CSV file")
    public ResponseEntity<List<UserDto.UserResponse>> bulkUpload(@RequestParam("file") MultipartFile file) {
        return ResponseEntity.ok(userService.bulkUploadStudents(file));
    }

    @GetMapping("/stats")
    public ResponseEntity<UserDto.UserStatsResponse> getStats() {
        return ResponseEntity.ok(userService.getStats());
    }
}
