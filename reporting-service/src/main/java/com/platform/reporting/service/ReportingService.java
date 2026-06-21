package com.platform.reporting.service;

import com.platform.reporting.dto.AnalyticsDto;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.util.List;

@Service
@RequiredArgsConstructor
public class ReportingService {

    public AnalyticsDto.AnalyticsResponse getDashboardAnalytics() {
        return AnalyticsDto.AnalyticsResponse.builder()
                .stats(AnalyticsDto.DashboardStats.builder()
                        .totalStudents(120).totalTrainers(15).totalEvaluators(8)
                        .totalCourses(24).totalEnrollments(340).totalEvaluations(12)
                        .activeSchedules(6).averageScore(74.5).build())
                .technologyScores(List.of(
                        new AnalyticsDto.ChartDataPoint("Java", 78.3),
                        new AnalyticsDto.ChartDataPoint("Python", 82.1),
                        new AnalyticsDto.ChartDataPoint("Data Science", 71.4),
                        new AnalyticsDto.ChartDataPoint("React", 85.0),
                        new AnalyticsDto.ChartDataPoint("Spring Boot", 76.8),
                        new AnalyticsDto.ChartDataPoint("DevOps", 69.2)))
                .courseEnrollments(List.of(
                        new AnalyticsDto.ChartDataPoint("Java Batch 1", 45),
                        new AnalyticsDto.ChartDataPoint("Python Batch 2", 38),
                        new AnalyticsDto.ChartDataPoint("DS Batch 1", 29),
                        new AnalyticsDto.ChartDataPoint("React Batch 3", 51),
                        new AnalyticsDto.ChartDataPoint("DevOps Batch 1", 22)))
                .monthlyTrends(List.of(
                        new AnalyticsDto.TrendData("Jan", 28, 4, 70.2),
                        new AnalyticsDto.TrendData("Feb", 35, 5, 72.8),
                        new AnalyticsDto.TrendData("Mar", 42, 6, 74.1),
                        new AnalyticsDto.TrendData("Apr", 38, 5, 73.5),
                        new AnalyticsDto.TrendData("May", 55, 7, 76.9),
                        new AnalyticsDto.TrendData("Jun", 61, 8, 78.3)))
                .roundAverages(List.of(
                        new AnalyticsDto.ChartDataPoint("Round 1", 68.4),
                        new AnalyticsDto.ChartDataPoint("Round 2", 74.2),
                        new AnalyticsDto.ChartDataPoint("Round 3", 79.7),
                        new AnalyticsDto.ChartDataPoint("Round 4", 82.1)))
                .build();
    }
}
