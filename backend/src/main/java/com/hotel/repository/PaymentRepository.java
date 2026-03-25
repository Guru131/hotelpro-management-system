package com.hotel.repository;

import com.hotel.entity.Payment;
import com.hotel.enums.PaymentStatus;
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
public interface PaymentRepository extends JpaRepository<Payment, Long> {
    Page<Payment> findByPropertyId(Long propertyId, Pageable pageable);
    Page<Payment> findByTenantId(Long tenantId, Pageable pageable);
    Page<Payment> findByPaymentStatus(PaymentStatus status, Pageable pageable);
    List<Payment> findByBookingId(Long bookingId);

    // Overdue payments: due date passed and still pending
    @Query("SELECT p FROM Payment p WHERE p.dueDate < :today AND p.paymentStatus = 'PENDING'")
    List<Payment> findOverduePayments(@Param("today") LocalDate today);

    // Due tomorrow reminders
    @Query("SELECT p FROM Payment p WHERE p.dueDate = :tomorrow AND p.paymentStatus = 'PENDING'")
    List<Payment> findPaymentsDueTomorrow(@Param("tomorrow") LocalDate tomorrow);

    // Revenue totals
    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.paymentStatus = 'PAID' AND p.property.id = :propertyId")
    BigDecimal getTotalRevenueByProperty(@Param("propertyId") Long propertyId);

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.paymentStatus = 'PAID'")
    BigDecimal getTotalRevenue();

    @Query("SELECT SUM(p.amount) FROM Payment p WHERE p.paymentStatus = 'PENDING' OR p.paymentStatus = 'OVERDUE'")
    BigDecimal getTotalPendingAmount();

    // Monthly revenue grouping
    @Query(value = "SELECT DATE_FORMAT(paid_date,'%Y-%m') as month, SUM(amount) as revenue " +
                   "FROM payments WHERE payment_status='PAID' AND YEAR(paid_date) = :year " +
                   "GROUP BY month ORDER BY month",
           nativeQuery = true)
    List<Object[]> getMonthlyRevenue(@Param("year") int year);

    List<Payment> findByBillingMonthAndTenantId(String billingMonth, Long tenantId);
    boolean existsByBookingIdAndBillingMonth(Long bookingId, String billingMonth);
}
