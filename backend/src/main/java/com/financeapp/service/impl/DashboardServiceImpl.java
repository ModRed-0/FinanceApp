package com.financeapp.service.impl;

import com.financeapp.dto.response.DashboardSummaryResponse;
import com.financeapp.entity.BillReminder;
import com.financeapp.entity.SavingsGoal;
import com.financeapp.repository.*;
import com.financeapp.service.DashboardService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.Month;
import java.util.*;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class DashboardServiceImpl implements DashboardService {

    private final IncomeRepository incomeRepository;
    private final ExpenseRepository expenseRepository;
    private final BudgetRepository budgetRepository;
    private final SavingsGoalRepository savingsGoalRepository;
    private final BillReminderRepository billReminderRepository;

    @Override
    public DashboardSummaryResponse getSummary(Long userId) {
        LocalDate now = LocalDate.now();
        int month = now.getMonthValue();
        int year = now.getYear();

        BigDecimal totalIncome = incomeRepository.sumByUserIdAndMonthAndYear(userId, month, year);
        if (totalIncome == null) totalIncome = BigDecimal.ZERO;

        BigDecimal totalExpense = expenseRepository.sumByUserIdAndMonthAndYear(userId, month, year);
        if (totalExpense == null) totalExpense = BigDecimal.ZERO;

        BigDecimal netSavings = totalIncome.subtract(totalExpense);

        // Category breakdowns
        Map<String, BigDecimal> expenseByCategory = new LinkedHashMap<>();
        expenseRepository.sumByCategoryForUserAndMonth(userId, month, year)
                .forEach(row -> expenseByCategory.put(row[0].toString(), (BigDecimal) row[1]));

        Map<String, BigDecimal> incomeByCategory = new LinkedHashMap<>();
        incomeRepository.sumByCategoryForUserAndMonth(userId, month, year)
                .forEach(row -> incomeByCategory.put(row[0].toString(), (BigDecimal) row[1]));

        // Monthly trend (last 6 months)
        List<DashboardSummaryResponse.MonthlyTrendItem> trend = new ArrayList<>();
        for (int i = 5; i >= 0; i--) {
            LocalDate d = now.minusMonths(i);
            int m = d.getMonthValue();
            int y = d.getYear();
            BigDecimal inc = incomeRepository.sumByUserIdAndMonthAndYear(userId, m, y);
            BigDecimal exp = expenseRepository.sumByUserIdAndMonthAndYear(userId, m, y);
            if (inc == null) inc = BigDecimal.ZERO;
            if (exp == null) exp = BigDecimal.ZERO;
            DashboardSummaryResponse.MonthlyTrendItem item = new DashboardSummaryResponse.MonthlyTrendItem();
            item.setMonth(Month.of(m).name().substring(0, 3));
            item.setIncome(inc);
            item.setExpense(exp);
            item.setSavings(inc.subtract(exp));
            trend.add(item);
        }

        // Budgets
        var budgets = budgetRepository.findByUserIdAndMonthAndYear(userId, month, year);
        long exceeded = budgets.stream().filter(b -> {
            BigDecimal spent = expenseRepository.sumByCategoryAndMonth(userId, b.getCategory(), month, year);
            return spent != null && spent.compareTo(b.getLimitAmount()) > 0;
        }).count();

        // Savings goals
        var goals = savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(userId);
        BigDecimal totalGoalTarget = goals.stream().map(SavingsGoal::getTargetAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal totalGoalCurrent = goals.stream().map(SavingsGoal::getCurrentAmount)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        // Bills
        long upcomingBills = billReminderRepository.findByUserIdAndDueDateBetweenOrderByDueDateAsc(
                userId, now, now.plusDays(7)).stream()
                .filter(b -> b.getStatus() == BillReminder.BillStatus.PENDING).count();
        long overdueBills = billReminderRepository.findByUserIdOrderByDueDateAsc(userId).stream()
                .filter(b -> b.getStatus() == BillReminder.BillStatus.PENDING && b.getDueDate().isBefore(now))
                .count();

        // Financial health score (simple heuristic 0-100)
        double healthScore = calculateHealthScore(totalIncome, totalExpense, netSavings, exceeded, budgets.size());

        DashboardSummaryResponse response = new DashboardSummaryResponse();
        response.setTotalIncomeThisMonth(totalIncome);
        response.setTotalExpenseThisMonth(totalExpense);
        response.setNetSavingsThisMonth(netSavings);
        response.setTotalSavingsGoalAmount(totalGoalTarget);
        response.setTotalSavingsAchieved(totalGoalCurrent);
        response.setActiveBudgets(budgets.size());
        response.setExceededBudgets((int) exceeded);
        response.setUpcomingBills((int) upcomingBills);
        response.setOverdueBills((int) overdueBills);
        response.setMonthlyTrend(trend);
        response.setExpenseByCategory(expenseByCategory);
        response.setIncomeByCategory(incomeByCategory);
        response.setFinancialHealthScore(healthScore);
        return response;
    }

    private double calculateHealthScore(BigDecimal income, BigDecimal expense, BigDecimal savings,
                                        long exceededBudgets, int totalBudgets) {
        if (income.compareTo(BigDecimal.ZERO) == 0) return 50;
        double savingsRate = savings.divide(income, 4, RoundingMode.HALF_UP).doubleValue();
        double score = 50 + (savingsRate * 40); // up to 90 from savings rate
        if (totalBudgets > 0) score -= (exceededBudgets * 10.0 / totalBudgets); // penalize exceeded budgets
        return Math.max(0, Math.min(100, score));
    }
}
