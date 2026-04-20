package com.financeapp.repository;

import com.financeapp.entity.BillReminder;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;

@Repository
public interface BillReminderRepository extends JpaRepository<BillReminder, Long> {
    List<BillReminder> findByUserIdOrderByDueDateAsc(Long userId);
    List<BillReminder> findByUserIdAndDueDateBetweenOrderByDueDateAsc(Long userId, LocalDate start, LocalDate end);
    List<BillReminder> findByUserIdAndStatus(Long userId, BillReminder.BillStatus status);
    List<BillReminder> findByDueDateAndStatus(LocalDate dueDate, BillReminder.BillStatus status);
}
