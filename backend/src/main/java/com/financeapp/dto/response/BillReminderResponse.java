package com.financeapp.dto.response;

import com.financeapp.entity.BillReminder;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class BillReminderResponse {
    private Long id;
    private String title;
    private BigDecimal amount;
    private LocalDate dueDate;
    private BillReminder.BillCategory category;
    private BillReminder.BillStatus status;
    private boolean isRecurring;
    private BillReminder.RecurrenceType recurrenceType;
    private String notes;
    private long daysUntilDue;
    private boolean isOverdue;
    private LocalDateTime createdAt;
}
