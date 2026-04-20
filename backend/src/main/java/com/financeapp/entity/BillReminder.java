package com.financeapp.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "bill_reminders")
@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class BillReminder {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Column(nullable = false)
    private String title;

    @Column(nullable = false, precision = 15, scale = 2)
    private BigDecimal amount;

    @Column(nullable = false)
    private LocalDate dueDate;

    @Enumerated(EnumType.STRING)
    private BillCategory category;

    @Enumerated(EnumType.STRING)
    private BillStatus status;

    private boolean isRecurring;

    @Enumerated(EnumType.STRING)
    private RecurrenceType recurrenceType;

    private String notes;

    @CreationTimestamp
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public enum BillCategory {
        RENT, ELECTRICITY, WATER, INTERNET, PHONE, INSURANCE,
        SUBSCRIPTION, LOAN_EMI, CREDIT_CARD, OTHER
    }

    public enum BillStatus {
        PENDING, PAID, OVERDUE
    }

    public enum RecurrenceType {
        DAILY, WEEKLY, MONTHLY, YEARLY
    }
}
