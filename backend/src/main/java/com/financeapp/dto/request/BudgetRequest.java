package com.financeapp.dto.request;

import com.financeapp.entity.Expense;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class BudgetRequest {
    @NotNull
    private Expense.ExpenseCategory category;

    @NotNull
    @DecimalMin("1.0")
    private BigDecimal limitAmount;

    @Min(1) @Max(12)
    private int month;

    @Min(2000)
    private int year;

    private BigDecimal alertThreshold = BigDecimal.valueOf(80);
}
