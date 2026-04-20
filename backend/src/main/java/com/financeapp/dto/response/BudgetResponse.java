package com.financeapp.dto.response;

import com.financeapp.entity.Expense;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
public class BudgetResponse {
    private Long id;
    private Expense.ExpenseCategory category;
    private BigDecimal limitAmount;
    private BigDecimal spentAmount;
    private BigDecimal remainingAmount;
    private double percentageUsed;
    private boolean isExceeded;
    private boolean isNearLimit;
    private int month;
    private int year;
    private BigDecimal alertThreshold;
    private LocalDateTime createdAt;
}
