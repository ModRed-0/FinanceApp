package com.financeapp.service;

import com.financeapp.dto.request.ExpenseRequest;
import com.financeapp.dto.response.ExpenseResponse;
import java.util.List;

public interface ExpenseService {
    ExpenseResponse create(Long userId, ExpenseRequest request);
    ExpenseResponse update(Long userId, Long id, ExpenseRequest request);
    void delete(Long userId, Long id);
    List<ExpenseResponse> getAllByUser(Long userId);
    List<ExpenseResponse> getByUserAndMonth(Long userId, int month, int year);
    ExpenseResponse getById(Long userId, Long id);
}
