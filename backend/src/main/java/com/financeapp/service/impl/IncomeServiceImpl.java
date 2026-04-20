package com.financeapp.service.impl;

import com.financeapp.dto.request.IncomeRequest;
import com.financeapp.dto.response.IncomeResponse;
import com.financeapp.entity.Income;
import com.financeapp.entity.User;
import com.financeapp.exception.BadRequestException;
import com.financeapp.exception.ResourceNotFoundException;
import com.financeapp.repository.IncomeRepository;
import com.financeapp.repository.UserRepository;
import com.financeapp.service.IncomeService;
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
public class IncomeServiceImpl implements IncomeService {

    private final IncomeRepository incomeRepository;
    private final UserRepository userRepository;
    private final ModelMapper modelMapper;

    @Override
    public IncomeResponse create(Long userId, IncomeRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        Income income = Income.builder()
                .user(user)
                .title(request.getTitle())
                .amount(request.getAmount())
                .category(request.getCategory())
                .date(request.getDate())
                .description(request.getDescription())
                .source(request.getSource())
                .isRecurring(request.isRecurring())
                .recurrenceType(request.getRecurrenceType())
                .build();
        return modelMapper.map(incomeRepository.save(income), IncomeResponse.class);
    }

    @Override
    public IncomeResponse update(Long userId, Long id, IncomeRequest request) {
        Income income = getOwnedIncome(userId, id);
        income.setTitle(request.getTitle());
        income.setAmount(request.getAmount());
        income.setCategory(request.getCategory());
        income.setDate(request.getDate());
        income.setDescription(request.getDescription());
        income.setSource(request.getSource());
        income.setRecurring(request.isRecurring());
        income.setRecurrenceType(request.getRecurrenceType());
        return modelMapper.map(incomeRepository.save(income), IncomeResponse.class);
    }

    @Override
    public void delete(Long userId, Long id) {
        Income income = getOwnedIncome(userId, id);
        incomeRepository.delete(income);
    }

    @Override
    @Transactional(readOnly = true)
    public List<IncomeResponse> getAllByUser(Long userId) {
        return incomeRepository.findByUserIdOrderByDateDesc(userId)
                .stream().map(i -> modelMapper.map(i, IncomeResponse.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public List<IncomeResponse> getByUserAndMonth(Long userId, int month, int year) {
        LocalDate start = LocalDate.of(year, month, 1);
        LocalDate end = start.withDayOfMonth(start.lengthOfMonth());
        return incomeRepository.findByUserIdAndDateBetweenOrderByDateDesc(userId, start, end)
                .stream().map(i -> modelMapper.map(i, IncomeResponse.class))
                .collect(Collectors.toList());
    }

    @Override
    @Transactional(readOnly = true)
    public IncomeResponse getById(Long userId, Long id) {
        return modelMapper.map(getOwnedIncome(userId, id), IncomeResponse.class);
    }

    private Income getOwnedIncome(Long userId, Long id) {
        Income income = incomeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Income", id));
        if (!income.getUser().getId().equals(userId)) {
            throw new BadRequestException("Access denied");
        }
        return income;
    }
}
