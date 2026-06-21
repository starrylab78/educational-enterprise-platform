package com.platform.scheduling.dto;

import com.platform.scheduling.entity.DayOfWeek;
import jakarta.validation.constraints.NotNull;
import lombok.Data;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.LocalTime;
import java.util.List;

public class SchedulingDto {

    @Data
    public static class CreateScheduleRequest {
        @NotNull private String weekLabel;
        @NotNull private LocalDate weekStartDate;
        @NotNull private LocalDate weekEndDate;
    }

    @Data
    public static class AllocateSlotRequest {
        @NotNull private Long moduleId;
        @NotNull private String moduleName;
        @NotNull private Long trainerId;
        @NotNull private String trainerName;
        private Long courseId;
        private String courseName;
    }

    @Data
    public static class SlotResponse {
        private Long id;
        private Long scheduleId;
        private DayOfWeek dayOfWeek;
        private LocalTime startTime;
        private LocalTime endTime;
        private String slotLabel;
        private Long moduleId;
        private String moduleName;
        private Long trainerId;
        private String trainerName;
        private Long courseId;
        private String courseName;
        private boolean allocated;
    }

    @Data
    public static class ScheduleResponse {
        private Long id;
        private String weekLabel;
        private LocalDate weekStartDate;
        private LocalDate weekEndDate;
        private boolean active;
        private List<SlotResponse> slots;
        private LocalDateTime createdAt;
    }
}
