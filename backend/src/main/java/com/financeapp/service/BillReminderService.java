package com.financeapp.service;

import com.financeapp.dto.request.BillReminderRequest;
import com.financeapp.dto.response.BillReminderResponse;
import java.util.List;

public interface BillReminderService {
    BillReminderResponse create(Long userId, BillReminderRequest request);
    BillReminderResponse update(Long userId, Long id, BillReminderRequest request);
    BillReminderResponse markAsPaid(Long userId, Long id);
    void delete(Long userId, Long id);
    List<BillReminderResponse> getAllByUser(Long userId);
    List<BillReminderResponse> getUpcoming(Long userId, int days);
}
