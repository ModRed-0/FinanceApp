package com.financeapp.service.impl;

import com.financeapp.dto.request.BillReminderRequest;
import com.financeapp.dto.response.BillReminderResponse;
import com.financeapp.entity.BillReminder;
import com.financeapp.entity.User;
import com.financeapp.exception.BadRequestException;
import com.financeapp.exception.ResourceNotFoundException;
import com.financeapp.repository.BillReminderRepository;
import com.financeapp.repository.UserRepository;
import com.financeapp.service.BillReminderService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class BillReminderServiceImpl implements BillReminderService {

    private final BillReminderRepository billReminderRepository;
    private final UserRepository userRepository;

    @Override
    public BillReminderResponse create(Long userId, BillReminderRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        BillReminder bill = BillReminder.builder()
                .user(user)
                .title(request.getTitle())
                .amount(request.getAmount())
                .dueDate(request.getDueDate())
                .category(request.getCategory())
                .status(BillReminder.BillStatus.PENDING)
                .isRecurring(request.isRecurring())
                .recurrenceType(request.getRecurrenceType())
                .notes(request.getNotes())
                .build();
        return toResponse(billReminderRepository.save(bill));
    }

    @Override
    public BillReminderResponse update(Long userId, Long id, BillReminderRequest request) {
        BillReminder bill = getOwned(userId, id);
        bill.setTitle(request.getTitle());
        bill.setAmount(request.getAmount());
        bill.setDueDate(request.getDueDate());
        bill.setCategory(request.getCategory());
        bill.setRecurring(request.isRecurring());
        bill.setRecurrenceType(request.getRecurrenceType());
        bill.setNotes(request.getNotes());
        return toResponse(billReminderRepository.save(bill));
    }

    @Override
    public BillReminderResponse markAsPaid(Long userId, Long id) {
        BillReminder bill = getOwned(userId, id);
        bill.setStatus(BillReminder.BillStatus.PAID);
        return toResponse(billReminderRepository.save(bill));
    }

    @Override
    public void delete(Long userId, Long id) {
        billReminderRepository.delete(getOwned(userId, id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<BillReminderResponse> getAllByUser(Long userId) {
        return billReminderRepository.findByUserIdOrderByDueDateAsc(userId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<BillReminderResponse> getUpcoming(Long userId, int days) {
        LocalDate end = LocalDate.now().plusDays(days);
        return billReminderRepository.findByUserIdAndDueDateBetweenOrderByDueDateAsc(
                userId, LocalDate.now(), end)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    private BillReminderResponse toResponse(BillReminder bill) {
        BillReminderResponse r = new BillReminderResponse();
        r.setId(bill.getId());
        r.setTitle(bill.getTitle());
        r.setAmount(bill.getAmount());
        r.setDueDate(bill.getDueDate());
        r.setCategory(bill.getCategory());
        r.setStatus(bill.getStatus());
        r.setRecurring(bill.isRecurring());
        r.setRecurrenceType(bill.getRecurrenceType());
        r.setNotes(bill.getNotes());
        r.setCreatedAt(bill.getCreatedAt());
        long days = ChronoUnit.DAYS.between(LocalDate.now(), bill.getDueDate());
        r.setDaysUntilDue(days);
        r.setOverdue(days < 0 && bill.getStatus() == BillReminder.BillStatus.PENDING);
        return r;
    }

    private BillReminder getOwned(Long userId, Long id) {
        BillReminder bill = billReminderRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("BillReminder", id));
        if (!bill.getUser().getId().equals(userId)) throw new BadRequestException("Access denied");
        return bill;
    }
}
