package com.financeapp.dto.response;

import com.financeapp.entity.SavingsGoal;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
public class SavingsGoalResponse {
    private Long id;
    private String title;
    private String description;
    private BigDecimal targetAmount;
    private BigDecimal currentAmount;
    private double progressPercentage;
    private BigDecimal remainingAmount;
    private LocalDate targetDate;
    private SavingsGoal.GoalStatus status;
    private String icon;
    private String color;
    private LocalDateTime createdAt;
}
