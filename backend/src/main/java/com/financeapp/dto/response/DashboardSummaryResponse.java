package com.financeapp.dto.response;

import lombok.Data;
import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
public class DashboardSummaryResponse {
    private BigDecimal totalIncomeThisMonth;
    private BigDecimal totalExpenseThisMonth;
    private BigDecimal netSavingsThisMonth;
    private BigDecimal totalSavingsGoalAmount;
    private BigDecimal totalSavingsAchieved;
    private int activeBudgets;
    private int exceededBudgets;
    private int upcomingBills;
    private int overdueBills;
    private List<MonthlyTrendItem> monthlyTrend;
    private Map<String, BigDecimal> expenseByCategory;
    private Map<String, BigDecimal> incomeByCategory;
    private double financialHealthScore;

    @Data
    public static class MonthlyTrendItem {
        private String month;
        private BigDecimal income;
        private BigDecimal expense;
        private BigDecimal savings;
    }
}
