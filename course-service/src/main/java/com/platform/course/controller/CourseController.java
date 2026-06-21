package com.platform.course.controller;

import com.platform.course.dto.CourseDto;
import com.platform.course.service.CourseService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Course Management")
public class CourseController {

    private final CourseService courseService;

    // Technologies
    @GetMapping("/technologies")
    public ResponseEntity<List<CourseDto.TechnologyResponse>> getAllTechnologies() {
        return ResponseEntity.ok(courseService.getAllTechnologies());
    }

    @PostMapping("/technologies")
    public ResponseEntity<CourseDto.TechnologyResponse> createTechnology(@Valid @RequestBody CourseDto.TechnologyRequest req) {
        return ResponseEntity.ok(courseService.createTechnology(req));
    }

    @PutMapping("/technologies/{id}")
    public ResponseEntity<CourseDto.TechnologyResponse> updateTechnology(@PathVariable Long id, @Valid @RequestBody CourseDto.TechnologyRequest req) {
        return ResponseEntity.ok(courseService.updateTechnology(id, req));
    }

    @DeleteMapping("/technologies/{id}")
    public ResponseEntity<Void> deleteTechnology(@PathVariable Long id) {
        courseService.deleteTechnology(id);
        return ResponseEntity.noContent().build();
    }

    // Courses
    @GetMapping("/courses")
    public ResponseEntity<List<CourseDto.CourseResponse>> getAllCourses() {
        return ResponseEntity.ok(courseService.getAllCourses());
    }

    @GetMapping("/courses/{id}")
    public ResponseEntity<CourseDto.CourseResponse> getCourseById(@PathVariable Long id) {
        return ResponseEntity.ok(courseService.getCourseById(id));
    }

    @PostMapping("/courses")
    public ResponseEntity<CourseDto.CourseResponse> createCourse(@Valid @RequestBody CourseDto.CourseRequest req) {
        return ResponseEntity.ok(courseService.createCourse(req));
    }

    @PutMapping("/courses/{id}")
    public ResponseEntity<CourseDto.CourseResponse> updateCourse(@PathVariable Long id, @Valid @RequestBody CourseDto.CourseRequest req) {
        return ResponseEntity.ok(courseService.updateCourse(id, req));
    }

    @DeleteMapping("/courses/{id}")
    public ResponseEntity<Void> deleteCourse(@PathVariable Long id) {
        courseService.deleteCourse(id);
        return ResponseEntity.noContent().build();
    }

    // Modules
    @GetMapping("/modules")
    public ResponseEntity<List<CourseDto.ModuleResponse>> getAllModules() {
        return ResponseEntity.ok(courseService.getAllModules());
    }

    @GetMapping("/courses/{courseId}/modules")
    public ResponseEntity<List<CourseDto.ModuleResponse>> getModulesByCourse(@PathVariable Long courseId) {
        return ResponseEntity.ok(courseService.getModulesByCourse(courseId));
    }

    @PostMapping("/modules")
    public ResponseEntity<CourseDto.ModuleResponse> createModule(@Valid @RequestBody CourseDto.ModuleRequest req) {
        return ResponseEntity.ok(courseService.createModule(req));
    }

    @PutMapping("/modules/{id}")
    public ResponseEntity<CourseDto.ModuleResponse> updateModule(@PathVariable Long id, @Valid @RequestBody CourseDto.ModuleRequest req) {
        return ResponseEntity.ok(courseService.updateModule(id, req));
    }

    @DeleteMapping("/modules/{id}")
    public ResponseEntity<Void> deleteModule(@PathVariable Long id) {
        courseService.deleteModule(id);
        return ResponseEntity.noContent().build();
    }
}
