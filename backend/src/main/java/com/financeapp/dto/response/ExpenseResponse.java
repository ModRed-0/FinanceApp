package com.financeapp.dto.response;

import com.financeapp.entity.Expense;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class ExpenseResponse {
    private Long id;
    private String title;
    private BigDecimal amount;
    private Expense.ExpenseCategory category;
    private LocalDate date;
    private String description;
    private String paymentMethod;
    private boolean isRecurring;
    private Expense.RecurrenceType recurrenceType;
    private boolean isSplit;
    private String splitWith;
    private BigDecimal splitAmount;
    private LocalDateTime createdAt;
}
