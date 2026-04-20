package com.financeapp.service.impl;

import com.financeapp.dto.request.SavingsGoalRequest;
import com.financeapp.dto.response.SavingsGoalResponse;
import com.financeapp.entity.SavingsGoal;
import com.financeapp.entity.User;
import com.financeapp.exception.BadRequestException;
import com.financeapp.exception.ResourceNotFoundException;
import com.financeapp.repository.SavingsGoalRepository;
import com.financeapp.repository.UserRepository;
import com.financeapp.service.SavingsGoalService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Transactional
public class SavingsGoalServiceImpl implements SavingsGoalService {

    private final SavingsGoalRepository savingsGoalRepository;
    private final UserRepository userRepository;

    @Override
    public SavingsGoalResponse create(Long userId, SavingsGoalRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", userId));
        SavingsGoal goal = SavingsGoal.builder()
                .user(user)
                .title(request.getTitle())
                .description(request.getDescription())
                .targetAmount(request.getTargetAmount())
                .currentAmount(request.getCurrentAmount() != null ? request.getCurrentAmount() : BigDecimal.ZERO)
                .targetDate(request.getTargetDate())
                .status(SavingsGoal.GoalStatus.IN_PROGRESS)
                .icon(request.getIcon())
                .color(request.getColor())
                .build();
        return toResponse(savingsGoalRepository.save(goal));
    }

    @Override
    public SavingsGoalResponse update(Long userId, Long id, SavingsGoalRequest request) {
        SavingsGoal goal = getOwned(userId, id);
        goal.setTitle(request.getTitle());
        goal.setDescription(request.getDescription());
        goal.setTargetAmount(request.getTargetAmount());
        goal.setTargetDate(request.getTargetDate());
        goal.setIcon(request.getIcon());
        goal.setColor(request.getColor());
        return toResponse(savingsGoalRepository.save(goal));
    }

    @Override
    public SavingsGoalResponse addContribution(Long userId, Long id, BigDecimal amount) {
        SavingsGoal goal = getOwned(userId, id);
        goal.setCurrentAmount(goal.getCurrentAmount().add(amount));
        if (goal.getCurrentAmount().compareTo(goal.getTargetAmount()) >= 0) {
            goal.setStatus(SavingsGoal.GoalStatus.COMPLETED);
        }
        return toResponse(savingsGoalRepository.save(goal));
    }

    @Override
    public void delete(Long userId, Long id) {
        savingsGoalRepository.delete(getOwned(userId, id));
    }

    @Override
    @Transactional(readOnly = true)
    public List<SavingsGoalResponse> getAllByUser(Long userId) {
        return savingsGoalRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream().map(this::toResponse).collect(Collectors.toList());
    }

    private SavingsGoalResponse toResponse(SavingsGoal goal) {
        SavingsGoalResponse r = new SavingsGoalResponse();
        r.setId(goal.getId());
        r.setTitle(goal.getTitle());
        r.setDescription(goal.getDescription());
        r.setTargetAmount(goal.getTargetAmount());
        r.setCurrentAmount(goal.getCurrentAmount());
        r.setTargetDate(goal.getTargetDate());
        r.setStatus(goal.getStatus());
        r.setIcon(goal.getIcon());
        r.setColor(goal.getColor());
        r.setCreatedAt(goal.getCreatedAt());
        BigDecimal remaining = goal.getTargetAmount().subtract(goal.getCurrentAmount());
        r.setRemainingAmount(remaining.max(BigDecimal.ZERO));
        double pct = 0;
        if (goal.getTargetAmount().compareTo(BigDecimal.ZERO) > 0) {
            pct = goal.getCurrentAmount()
                    .divide(goal.getTargetAmount(), 4, RoundingMode.HALF_UP)
                    .multiply(BigDecimal.valueOf(100)).doubleValue();
        }
        r.setProgressPercentage(Math.min(pct, 100));
        return r;
    }

    private SavingsGoal getOwned(Long userId, Long id) {
        SavingsGoal goal = savingsGoalRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("SavingsGoal", id));
        if (!goal.getUser().getId().equals(userId)) throw new BadRequestException("Access denied");
        return goal;
    }
}
