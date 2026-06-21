package com.platform.enrollment.dto;

import com.platform.enrollment.entity.EnrollmentStatus;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.List;

public class EnrollmentDto {

    @Data
    public static class EnrollRequest {
        @NotNull private Long studentId;
        private String studentName;
        private String studentEmail;
        @NotNull private Long courseId;
        private String courseName;
        private Long batchId;
        private String batchName;
        private Long technologyId;
        private String technologyName;
    }

    @Data
    public static class BulkEnrollRequest {
        @NotNull private List<Long> studentIds;
        @NotNull private Long courseId;
        private String courseName;
        private Long batchId;
        private String batchName;
        private Long technologyId;
        private String technologyName;
    }

    @Data
    public static class EnrollmentResponse {
        private Long id;
        private Long studentId;
        private String studentName;
        private String studentEmail;
        private Long courseId;
        private String courseName;
        private Long batchId;
        private String batchName;
        private Long technologyId;
        private String technologyName;
        private EnrollmentStatus status;
        private LocalDateTime enrolledAt;
    }

    @Data
    public static class EnrollmentStats {
        private long totalEnrollments;
        private long activeEnrollments;
        private long completedEnrollments;
        private long droppedEnrollments;
    }
}
