package com.financeapp.dto.request;

import com.financeapp.entity.Expense;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class ExpenseRequest {
    @NotBlank(message = "Title is required")
    private String title;

    @NotNull(message = "Amount is required")
    @DecimalMin(value = "0.01", message = "Amount must be positive")
    private BigDecimal amount;

    @NotNull(message = "Category is required")
    private Expense.ExpenseCategory category;

    @NotNull(message = "Date is required")
    private LocalDate date;

    private String description;
    private String paymentMethod;
    private boolean isRecurring;
    private Expense.RecurrenceType recurrenceType;
    private boolean isSplit;
    private String splitWith;
    private BigDecimal splitAmount;
}
