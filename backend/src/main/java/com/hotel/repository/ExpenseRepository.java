package com.hotel.repository;

import com.hotel.entity.Expense;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;

@Repository
public interface ExpenseRepository extends JpaRepository<Expense, Long> {
    Page<Expense> findByPropertyId(Long propertyId, Pageable pageable);
    List<Expense> findByPropertyIdAndExpenseDateBetween(Long propertyId, LocalDate from, LocalDate to);

    @Query("SELECT SUM(e.amount) FROM Expense e WHERE e.property.id = :propertyId")
    BigDecimal getTotalExpenseByProperty(@Param("propertyId") Long propertyId);

    @Query(value = "SELECT category, SUM(amount) as total FROM expenses WHERE property_id = :propertyId " +
                   "GROUP BY category ORDER BY total DESC",
           nativeQuery = true)
    List<Object[]> getExpenseByCategory(@Param("propertyId") Long propertyId);
}
