package com.financeapp.dto.request;

import com.financeapp.entity.BillReminder;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class BillReminderRequest {
    @NotBlank
    private String title;

    @NotNull @DecimalMin("0.01")
    private BigDecimal amount;

    @NotNull
    private LocalDate dueDate;

    private BillReminder.BillCategory category;
    private boolean isRecurring;
    private BillReminder.RecurrenceType recurrenceType;
    private String notes;
}
