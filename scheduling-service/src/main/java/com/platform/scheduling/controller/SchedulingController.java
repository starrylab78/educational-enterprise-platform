package com.platform.scheduling.controller;

import com.platform.scheduling.dto.SchedulingDto;
import com.platform.scheduling.service.SchedulingService;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/schedules")
@RequiredArgsConstructor
@Tag(name = "Scheduling")
public class SchedulingController {

    private final SchedulingService schedulingService;

    @PostMapping
    public ResponseEntity<SchedulingDto.ScheduleResponse> createSchedule(
            @Valid @RequestBody SchedulingDto.CreateScheduleRequest req) {
        return ResponseEntity.ok(schedulingService.createSchedule(req));
    }

    @GetMapping
    public ResponseEntity<List<SchedulingDto.ScheduleResponse>> getAllSchedules() {
        return ResponseEntity.ok(schedulingService.getAllSchedules());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SchedulingDto.ScheduleResponse> getScheduleById(@PathVariable Long id) {
        return ResponseEntity.ok(schedulingService.getScheduleById(id));
    }

    @PutMapping("/slots/{slotId}/allocate")
    public ResponseEntity<SchedulingDto.SlotResponse> allocateSlot(
            @PathVariable Long slotId,
            @Valid @RequestBody SchedulingDto.AllocateSlotRequest req) {
        return ResponseEntity.ok(schedulingService.allocateSlot(slotId, req));
    }

    @DeleteMapping("/slots/{slotId}/allocate")
    public ResponseEntity<SchedulingDto.SlotResponse> clearSlot(@PathVariable Long slotId) {
        return ResponseEntity.ok(schedulingService.clearSlot(slotId));
    }

    @GetMapping("/trainer/{trainerId}")
    public ResponseEntity<List<SchedulingDto.SlotResponse>> getTrainerSchedule(@PathVariable Long trainerId) {
        return ResponseEntity.ok(schedulingService.getTrainerSchedule(trainerId));
    }
}
