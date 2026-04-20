package com.financeapp.service;

import com.financeapp.dto.request.IncomeRequest;
import com.financeapp.dto.response.IncomeResponse;

import java.util.List;

public interface IncomeService {
    IncomeResponse create(Long userId, IncomeRequest request);
    IncomeResponse update(Long userId, Long id, IncomeRequest request);
    void delete(Long userId, Long id);
    List<IncomeResponse> getAllByUser(Long userId);
    List<IncomeResponse> getByUserAndMonth(Long userId, int month, int year);
    IncomeResponse getById(Long userId, Long id);
}
