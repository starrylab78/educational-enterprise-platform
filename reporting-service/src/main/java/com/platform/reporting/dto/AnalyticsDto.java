package com.platform.reporting.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.util.List;

public class AnalyticsDto {

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class DashboardStats {
        private long totalStudents;
        private long totalTrainers;
        private long totalEvaluators;
        private long totalCourses;
        private long totalEnrollments;
        private long totalEvaluations;
        private long activeSchedules;
        private double averageScore;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class ChartDataPoint {
        private String label;
        private double value;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class TrendData {
        private String period;
        private long enrollments;
        private long evaluations;
        private double averageScore;
    }

    @Data @Builder @NoArgsConstructor @AllArgsConstructor
    public static class AnalyticsResponse {
        private DashboardStats stats;
        private List<ChartDataPoint> technologyScores;
        private List<ChartDataPoint> courseEnrollments;
        private List<TrendData> monthlyTrends;
        private List<ChartDataPoint> roundAverages;
    }
}
