package com.platform.reporting.controller;

import com.platform.reporting.dto.AnalyticsDto;
import com.platform.reporting.service.ReportingService;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
@Tag(name = "Reporting & Analytics")
public class ReportingController {
    private final ReportingService reportingService;

    @GetMapping("/analytics/dashboard")
    public ResponseEntity<AnalyticsDto.AnalyticsResponse> getDashboard() {
        return ResponseEntity.ok(reportingService.getDashboardAnalytics());
    }

    @GetMapping("/reports/health")
    public ResponseEntity<String> health() {
        return ResponseEntity.ok("reporting-service UP");
    }
}
