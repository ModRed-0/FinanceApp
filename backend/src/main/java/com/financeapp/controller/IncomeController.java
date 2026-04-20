package com.financeapp.controller;

import com.financeapp.dto.request.IncomeRequest;
import com.financeapp.dto.response.IncomeResponse;
import com.financeapp.security.UserPrincipal;
import com.financeapp.service.IncomeService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/incomes")
@RequiredArgsConstructor
public class IncomeController {

    private final IncomeService incomeService;

    @PostMapping
    public ResponseEntity<IncomeResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody IncomeRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(incomeService.create(principal.getId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<IncomeResponse> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody IncomeRequest request) {
        return ResponseEntity.ok(incomeService.update(principal.getId(), id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        incomeService.delete(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<IncomeResponse>> getAll(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(incomeService.getAllByUser(principal.getId()));
    }

    @GetMapping("/monthly")
    public ResponseEntity<List<IncomeResponse>> getByMonth(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam int month,
            @RequestParam int year) {
        return ResponseEntity.ok(incomeService.getByUserAndMonth(principal.getId(), month, year));
    }

    @GetMapping("/{id}")
    public ResponseEntity<IncomeResponse> getById(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(incomeService.getById(principal.getId(), id));
    }
}
