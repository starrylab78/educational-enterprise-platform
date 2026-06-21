package com.platform.course.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

public class CourseDto {

    @Data
    public static class TechnologyRequest {
        @NotBlank private String name;
        private String description;
        private String iconUrl;
    }

    @Data
    public static class TechnologyResponse {
        private Long id;
        private String name;
        private String description;
        private String iconUrl;
        private boolean active;
        private LocalDateTime createdAt;
    }

    @Data
    public static class CourseRequest {
        @NotBlank private String name;
        private String description;
        private String batchName;
        private LocalDate startDate;
        private LocalDate endDate;
        private Long technologyId;
    }

    @Data
    public static class CourseResponse {
        private Long id;
        private String name;
        private String description;
        private String batchName;
        private LocalDate startDate;
        private LocalDate endDate;
        private boolean active;
        private TechnologyResponse technology;
        private List<ModuleResponse> modules;
        private LocalDateTime createdAt;
    }

    @Data
    public static class ModuleRequest {
        @NotBlank private String name;
        private String description;
        private Integer durationHours;
        private Integer orderIndex;
        private Long courseId;
    }

    @Data
    public static class ModuleResponse {
        private Long id;
        private String name;
        private String description;
        private Integer durationHours;
        private Integer orderIndex;
        private Long courseId;
        private String courseName;
        private boolean active;
    }
}
