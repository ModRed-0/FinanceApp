package com.financeapp.service.impl;

import com.financeapp.dto.request.ExpenseRequest;
import com.financeapp.dto.response.ExpenseResponse;
import com.financeapp.entity.Expense;
import com.financeapp.entity.User;
import com.financeapp.exception.BadRequestException;
import com.financeapp.exception.ResourceNotFoundException;
import com.financeapp.repository.ExpenseRepository;
import com.financeapp.repository.UserRepository;
import com.financeapp.service.ExpenseService;
import lombok.RequiredArgsConstructor;
import org.modelmapper.ModelMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class ExpenseServiceImpl implements ExpenseService {

    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Override
    public ExpenseResponse create(Long userId, ExpenseRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        Expense expense = Expense.builder()
                .user(user)
                .title(request.getTitle())
                .amount(request.getAmount())
                .category(request.getCategory())
                .date(request.getDate())
                .description(request.getDescription())
                .paymentMethod(request.getPaymentMethod())
                .isRecurring(request.isRecurring())
                .recurrenceType(request.getRecurrenceType())
                .isSplit(request.isSplit())
                .splitWith(request.getSplitWith())
                .splitAmount(request.getSplitAmount())
                .build();
        return modelMapper.map(expenseRepository.save(expense), ExpenseResponse.class);
    }

    @Override
    public ExpenseResponse update(Long userId, Long id, ExpenseRequest request) {
        Expense expense = getOwnedExpense(userId, id);
        expense.setTitle(request.getTitle());
        expense.setAmount(request.getAmount());
        expense.setCategory(request.getCategory());
        expense.setDate(request.getDate());
        expense.setDescription(request.getDescription());
        expense.setPaymentMethod(request.getPaymentMethod());
        expense.setRecurring(request.isRecurring());
        expense.setRecurrenceType(request.getRecurrenceType());
        expense.setSplit(request.isSplit());
        expense.setSplitWith(request.getSplitWith());
        expense.setSplitAmount(request.getSplitAmount());
        return modelMapper.map(expenseRepository.save(expense), ExpenseResponse.class);
    }

    @Override
    public void delete(Long userId, Long id) {
        expenseRepository.delete(getOwnedExpense(userId, id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponse> getAllByUser(Long userId) {
        return expenseRepository.findByUserIdOrderByDateDesc(userId)
                .stream().map(e -> modelMapper.map(e, ExpenseResponse.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<ExpenseResponse> getByUserAndMonth(Long userId, int month, int year) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        return expenseRepository.findByUserIdAndDateBetweenOrderByDateDesc(userId, start, end)
                .stream().map(e -> modelMapper.map(e, ExpenseResponse.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public ExpenseResponse getById(Long userId, Long id) {
        return modelMapper.map(getOwnedExpense(userId, id), ExpenseResponse.class);
    }

    private Expense getOwnedExpense(Long userId, Long id) {
        Expense expense = expenseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Expense", id));
        if (!expense.getUser().getId().equals(userId)) {
            throw new BadRequestException("Access denied");
        }
        return expense;
    }
}
