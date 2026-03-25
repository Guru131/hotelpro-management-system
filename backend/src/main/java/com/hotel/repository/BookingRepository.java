package com.hotel.repository;

import com.hotel.entity.Booking;
import com.hotel.enums.BookingStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.Optional;

@Repository
public interface BookingRepository extends JpaRepository<Booking, Long> {
    Page<Booking> findByPropertyId(Long propertyId, Pageable pageable);
    Page<Booking> findByTenantId(Long tenantId, Pageable pageable);
    Page<Booking> findByStatus(BookingStatus status, Pageable pageable);
    Optional<Booking> findByBookingNumber(String bookingNumber);

    List<Booking> findByRoomIdAndStatus(Long roomId, BookingStatus status);
    boolean existsByRoomIdAndStatusIn(Long roomId, List<BookingStatus> statuses);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.status = :status")
    long countByStatus(@Param("status") BookingStatus status);

    @Query("SELECT b FROM Booking b WHERE b.checkInDate >= :from AND b.checkInDate <= :to")
    List<Booking> findByCheckInDateBetween(@Param("from") LocalDate from, @Param("to") LocalDate to);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.property.id = :propertyId AND b.status = 'OCCUPIED'")
    long countOccupiedByProperty(@Param("propertyId") Long propertyId);

    // For monthly report grouping
    @Query(value = "SELECT DATE_FORMAT(created_at,'%Y-%m') as month, COUNT(*) as count " +
                   "FROM bookings WHERE YEAR(created_at) = :year GROUP BY month ORDER BY month",
           nativeQuery = true)
    List<Object[]> getMonthlyBookingCounts(@Param("year") int year);
}
