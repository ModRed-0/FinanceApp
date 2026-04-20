package com.financeapp.dto.request;

import com.financeapp.entity.Income;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class IncomeRequest {
    @NotBlank(message = "Title is required")
    private String title;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be positive")
    private BigDecimal amount;

    @NotNull(message = "Category is required")
    private Income.IncomeCategory category;

    @NotNull(message = "Date is required")
    private LocalDate date;

    private String description;
    private String source;
    private boolean isRecurring;
    private Income.RecurrenceType recurrenceType;
}
