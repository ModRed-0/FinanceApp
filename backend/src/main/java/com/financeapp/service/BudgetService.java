package com.financeapp.service;

import com.financeapp.dto.request.BudgetRequest;
import com.financeapp.dto.response.BudgetResponse;
import java.util.List;

public interface BudgetService {
    BudgetResponse create(Long userId, BudgetRequest request);
    BudgetResponse update(Long userId, Long id, BudgetRequest request);
    void delete(Long userId, Long id);
    List<BudgetResponse> getByUserAndMonth(Long userId, int month, int year);
    List<BudgetResponse> getAllByUser(Long userId);
}
