package com.financeapp.service;

import com.financeapp.dto.request.SavingsGoalRequest;
import com.financeapp.dto.response.SavingsGoalResponse;
import java.math.BigDecimal;
import java.util.List;

public interface SavingsGoalService {
    SavingsGoalResponse create(Long userId, SavingsGoalRequest request);
    SavingsGoalResponse update(Long userId, Long id, SavingsGoalRequest request);
    SavingsGoalResponse addContribution(Long userId, Long id, BigDecimal amount);
    void delete(Long userId, Long id);
    List<SavingsGoalResponse> getAllByUser(Long userId);
}
