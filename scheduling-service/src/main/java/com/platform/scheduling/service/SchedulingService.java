package com.platform.scheduling.service;

import com.platform.scheduling.dto.SchedulingDto;
import com.platform.scheduling.entity.DayOfWeek;
import com.platform.scheduling.entity.Schedule;
import com.platform.scheduling.entity.TimetableSlot;
import com.platform.scheduling.repository.ScheduleRepository;
import com.platform.scheduling.repository.TimetableSlotRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalTime;
import java.util.ArrayList;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class SchedulingService {

    private final ScheduleRepository scheduleRepository;
    private final TimetableSlotRepository slotRepository;

    private static final LocalTime[][] TIME_SLOTS = {
            {LocalTime.of(8, 0), LocalTime.of(11, 0)},
            {LocalTime.of(11, 0), LocalTime.of(14, 0)},
            {LocalTime.of(14, 0), LocalTime.of(17, 0)},
            {LocalTime.of(17, 0), LocalTime.of(20, 0)},
    };
    private static final String[] SLOT_LABELS = {"8AM-11AM", "11AM-2PM", "2PM-5PM", "5PM-8PM"};

    @Transactional
    public SchedulingDto.ScheduleResponse createSchedule(SchedulingDto.CreateScheduleRequest req) {
        Schedule schedule = Schedule.builder()
                .weekLabel(req.getWeekLabel())
                .weekStartDate(req.getWeekStartDate())
                .weekEndDate(req.getWeekEndDate())
                .active(true)
                .build();
        schedule = scheduleRepository.save(schedule);

        // Create blank slots for Mon-Fri x 4 time slots
        List<TimetableSlot> slots = new ArrayList<>();
        for (DayOfWeek day : DayOfWeek.values()) {
            for (int i = 0; i < TIME_SLOTS.length; i++) {
                TimetableSlot slot = TimetableSlot.builder()
                        .schedule(schedule)
                        .dayOfWeek(day)
                        .startTime(TIME_SLOTS[i][0])
                        .endTime(TIME_SLOTS[i][1])
                        .slotLabel(SLOT_LABELS[i])
                        .allocated(false)
                        .build();
                slots.add(slot);
            }
        }
        slotRepository.saveAll(slots);
        schedule.setSlots(slots);
        return mapSchedule(schedule);
    }

    public List<SchedulingDto.ScheduleResponse> getAllSchedules() {
        return scheduleRepository.findByActiveTrueOrderByWeekStartDateDesc()
                .stream().map(this::mapSchedule).toList();
    }

    public SchedulingDto.ScheduleResponse getScheduleById(Long id) {
        Schedule schedule = scheduleRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Schedule not found: " + id));
        return mapSchedule(schedule);
    }

    @Transactional
    public SchedulingDto.SlotResponse allocateSlot(Long slotId, SchedulingDto.AllocateSlotRequest req) {
        TimetableSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new RuntimeException("Slot not found: " + slotId));

        // Check trainer conflict
        boolean conflict = slotRepository.existsByScheduleIdAndDayOfWeekAndStartTimeAndTrainerId(
                slot.getSchedule().getId(), slot.getDayOfWeek(), slot.getStartTime(), req.getTrainerId());
if (conflict && slot.getTrainerId() != null
        && !slot.getTrainerId().equals(req.getTrainerId())) {
            throw new RuntimeException("Trainer already assigned to this time slot");
        }

        slot.setModuleId(req.getModuleId());
        slot.setModuleName(req.getModuleName());
        slot.setTrainerId(req.getTrainerId());
        slot.setTrainerName(req.getTrainerName());
        slot.setCourseId(req.getCourseId());
        slot.setCourseName(req.getCourseName());
        slot.setAllocated(true);

        return mapSlot(slotRepository.save(slot));
    }

    @Transactional
    public SchedulingDto.SlotResponse clearSlot(Long slotId) {
        TimetableSlot slot = slotRepository.findById(slotId)
                .orElseThrow(() -> new RuntimeException("Slot not found: " + slotId));
        slot.setModuleId(null); slot.setModuleName(null);
        slot.setTrainerId(null); slot.setTrainerName(null);
        slot.setCourseId(null); slot.setCourseName(null);
        slot.setAllocated(false);
        return mapSlot(slotRepository.save(slot));
    }

    public List<SchedulingDto.SlotResponse> getTrainerSchedule(Long trainerId) {
        return slotRepository.findByTrainerIdAndAllocatedTrue(trainerId)
                .stream().map(this::mapSlot).toList();
    }

    private SchedulingDto.ScheduleResponse mapSchedule(Schedule s) {
        SchedulingDto.ScheduleResponse r = new SchedulingDto.ScheduleResponse();
        r.setId(s.getId()); r.setWeekLabel(s.getWeekLabel());
        r.setWeekStartDate(s.getWeekStartDate()); r.setWeekEndDate(s.getWeekEndDate());
        r.setActive(s.isActive()); r.setCreatedAt(s.getCreatedAt());
        if (s.getSlots() != null)
            r.setSlots(s.getSlots().stream().map(this::mapSlot).toList());
        return r;
    }

    private SchedulingDto.SlotResponse mapSlot(TimetableSlot slot) {
        SchedulingDto.SlotResponse r = new SchedulingDto.SlotResponse();
        r.setId(slot.getId());
        r.setScheduleId(slot.getSchedule() != null ? slot.getSchedule().getId() : null);
        r.setDayOfWeek(slot.getDayOfWeek()); r.setStartTime(slot.getStartTime());
        r.setEndTime(slot.getEndTime()); r.setSlotLabel(slot.getSlotLabel());
        r.setModuleId(slot.getModuleId()); r.setModuleName(slot.getModuleName());
        r.setTrainerId(slot.getTrainerId()); r.setTrainerName(slot.getTrainerName());
        r.setCourseId(slot.getCourseId()); r.setCourseName(slot.getCourseName());
        r.setAllocated(slot.isAllocated());
        return r;
    }
}
