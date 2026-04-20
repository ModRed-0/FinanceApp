package com.financeapp.controller;

import com.financeapp.dto.request.BillReminderRequest;
import com.financeapp.dto.response.BillReminderResponse;
import com.financeapp.security.UserPrincipal;
import com.financeapp.service.BillReminderService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/bills")
@RequiredArgsConstructor
public class BillReminderController {

    private final BillReminderService billReminderService;

    @PostMapping
    public ResponseEntity<BillReminderResponse> create(
            @AuthenticationPrincipal UserPrincipal principal,
            @Valid @RequestBody BillReminderRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(billReminderService.create(principal.getId(), request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<BillReminderResponse> update(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id,
            @Valid @RequestBody BillReminderRequest request) {
        return ResponseEntity.ok(billReminderService.update(principal.getId(), id, request));
    }

    @PatchMapping("/{id}/pay")
    public ResponseEntity<BillReminderResponse> markPaid(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        return ResponseEntity.ok(billReminderService.markAsPaid(principal.getId(), id));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(
            @AuthenticationPrincipal UserPrincipal principal,
            @PathVariable Long id) {
        billReminderService.delete(principal.getId(), id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping
    public ResponseEntity<List<BillReminderResponse>> getAll(
            @AuthenticationPrincipal UserPrincipal principal) {
        return ResponseEntity.ok(billReminderService.getAllByUser(principal.getId()));
    }

    @GetMapping("/upcoming")
    public ResponseEntity<List<BillReminderResponse>> getUpcoming(
            @AuthenticationPrincipal UserPrincipal principal,
            @RequestParam(defaultValue = "7") int days) {
        return ResponseEntity.ok(billReminderService.getUpcoming(principal.getId(), days));
    }
}
