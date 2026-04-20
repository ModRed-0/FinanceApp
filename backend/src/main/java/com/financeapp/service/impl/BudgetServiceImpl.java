package com.financeapp.service.impl;

import com.financeapp.dto.request.BudgetRequest;
import com.financeapp.dto.response.BudgetResponse;
import com.financeapp.entity.Budget;
import com.financeapp.entity.User;
import com.financeapp.exception.BadRequestException;
import com.financeapp.exception.ResourceNotFoundException;
import com.financeapp.repository.BudgetRepository;
import com.financeapp.repository.ExpenseRepository;
import com.financeapp.repository.UserRepository;
import com.financeapp.service.BudgetService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class BudgetServiceImpl implements BudgetService {

    private final BudgetRepository budgetRepository;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    @Override
    public BudgetResponse create(Long userId, BudgetRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        // Prevent duplicate budget for same category+month+year
        budgetRepository.findByUserIdAndCategoryAndMonthAndYear(
                userId, request.getCategory(), request.getMonth(), request.getYear())
                .ifPresent(b -> { throw new BadRequestException("Budget already exists for this category and period"); });

        Budget budget = Budget.builder()
                .user(user)
                .category(request.getCategory())
                .limitAmount(request.getLimitAmount())
                .month(request.getMonth())
                .year(request.getYear())
                .alertThreshold(request.getAlertThreshold())
                .build();
        return enrichBudget(budgetRepository.save(budget), userId);
    }

    @Override
    public BudgetResponse update(Long userId, Long id, BudgetRequest request) {
        Budget budget = getOwnedBudget(userId, id);
        budget.setLimitAmount(request.getLimitAmount());
        budget.setAlertThreshold(request.getAlertThreshold());
        return enrichBudget(budgetRepository.save(budget), userId);
    }

    @Override
    public void delete(Long userId, Long id) {
        budgetRepository.delete(getOwnedBudget(userId, id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<BudgetResponse> getByUserAndMonth(Long userId, int month, int year) {
        return budgetRepository.findByUserIdAndMonthAndYear(userId, month, year)
                .stream().map(b -> enrichBudget(b, userId))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BudgetResponse> getAllByUser(Long userId) {
        return budgetRepository.findByUserId(userId)
                .stream().map(b -> enrichBudget(b, userId))
                .collect(Collectors.toList());
    }

    private BudgetResponse enrichBudget(Budget budget, Long userId) {
        BigDecimal spent = expenseRepository.sumByCategoryAndMonth(
                userId, budget.getCategory(), budget.getMonth(), budget.getYear());
        if (spent == null) spent = BigDecimal.ZERO;

        BudgetResponse response = new BudgetResponse();
        response.setId(budget.getId());
        response.setCategory(budget.getCategory());
        response.setLimitAmount(budget.getLimitAmount());
        response.setSpentAmount(spent);
        response.setRemainingAmount(budget.getLimitAmount().subtract(spent));
        response.setMonth(budget.getMonth());
        response.setYear(budget.getYear());
        response.setAlertThreshold(budget.getAlertThreshold());
        response.setCreatedAt(budget.getCreatedAt());

        double pct = 0;
        if (budget.getLimitAmount().compareTo(BigDecimal.ZERO) > 0) {
            pct = spent.divide(budget.getLimitAmount(), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100)).doubleValue();
        }
        response.setPercentageUsed(pct);
        response.setExceeded(pct > 100);
        response.setNearLimit(budget.getAlertThreshold() != null && pct >= budget.getAlertThreshold().doubleValue());
        return response;
    }

    private Budget getOwnedBudget(Long userId, Long id) {
        Budget budget = budgetRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Budget", id));
        if (!budget.getUser().getId().equals(userId)) throw new BadRequestException("Access denied");
        return budget;
    }
}
