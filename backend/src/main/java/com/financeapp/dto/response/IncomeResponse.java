package com.financeapp.dto.response;

import com.financeapp.entity.Income;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class IncomeResponse {
    private Long id;
    private String title;
    private BigDecimal amount;
    private Income.IncomeCategory category;
    private LocalDate date;
    private String description;
    private String source;
    private boolean isRecurring;
    private Income.RecurrenceType recurrenceType;
    private LocalDateTime createdAt;
}
