package com.financeapp.repository;

import com.financeapp.entity.Income;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface IncomeRepository extends JpaRepository<Income, Long> {

    List<Income> findByUserIdOrderByDateDesc(Long userId);

    List<Income> findByUserIdAndDateBetweenOrderByDateDesc(Long userId, LocalDate start, LocalDate end);

    @Query("SELECT SUM(i.amount) FROM Income i WHERE i.user.id = :userId AND MONTH(i.date) = :month AND YEAR(i.date) = :year")
    BigDecimal sumByUserIdAndMonthAndYear(@Param("userId") Long userId, @Param("month") int month, @Param("year") int year);

    @Query("SELECT i.category, SUM(i.amount) FROM Income i WHERE i.user.id = :userId AND YEAR(i.date) = :year AND MONTH(i.date) = :month GROUP BY i.category")
    List<Object[]> sumByCategoryForUserAndMonth(@Param("userId") Long userId, @Param("month") int month, @Param("year") int year);

    @Query("SELECT MONTH(i.date), SUM(i.amount) FROM Income i WHERE i.user.id = :userId AND YEAR(i.date) = :year GROUP BY MONTH(i.date) ORDER BY MONTH(i.date)")
    List<Object[]> monthlyTotalsForUser(@Param("userId") Long userId, @Param("year") int year);
}
