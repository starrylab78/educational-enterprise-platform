package com.platform.scheduling.repository;

import com.platform.scheduling.entity.TimetableSlot;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TimetableSlotRepository extends JpaRepository<TimetableSlot, Long> {
    List<TimetableSlot> findByScheduleId(Long scheduleId);
    List<TimetableSlot> findByTrainerIdAndAllocatedTrue(Long trainerId);
    boolean existsByScheduleIdAndDayOfWeekAndStartTimeAndTrainerId(
            Long scheduleId, com.platform.scheduling.entity.DayOfWeek day,
            java.time.LocalTime startTime, Long trainerId);
}
