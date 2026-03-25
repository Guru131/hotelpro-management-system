package com.hotel.scheduler;

import com.hotel.entity.Booking;
import com.hotel.enums.BookingStatus;
import com.hotel.enums.PaymentStatus;
import com.hotel.enums.PaymentType;
import com.hotel.entity.Payment;
import com.hotel.repository.BookingRepository;
import com.hotel.repository.PaymentRepository;
import com.hotel.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Component
@RequiredArgsConstructor
@Slf4j
public class RentRenewalScheduler {

    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final NotificationService notificationService;

    // Run every day at 01:00 AM
    @Scheduled(cron = "0 0 1 * * ?")
    @Transactional
    public void generateMonthlyRent() {
        log.info("Running monthly rent renewal job at {}", LocalDateTime.now());

        // Find all active / occupied bookings
        List<Booking> activeBookings = bookingRepository.findAll().stream()
                .filter(b -> b.getStatus() == BookingStatus.OCCUPIED)
                .toList();

        LocalDate today = LocalDate.now();

        for (Booking booking : activeBookings) {
            try {
                // Determine the "due day" based on check-in date, capped to max day of current month
                int dueDay = booking.getCheckInDate().getDayOfMonth();

                // Check 5 days ahead
                LocalDate targetDate = today.plusDays(5);

                // If targetDate matches the dueDay (accounting for end of month)
                if (targetDate.getDayOfMonth() == Math.min(dueDay, targetDate.lengthOfMonth())) {
                    
                    String billingMonth = YearMonth.from(targetDate).toString(); // e.g., 2024-05

                    // Check if rent is already generated for this billing month
                    boolean rentExists = paymentRepository.existsByBookingIdAndBillingMonth(booking.getId(), billingMonth);

                    if (!rentExists) {
                        String paymentNumber = "RENT-" + DateTimeFormatter.ofPattern("yyyyMM").format(targetDate)
                                + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

                        Payment payment = Payment.builder()
                                .paymentNumber(paymentNumber)
                                .booking(booking)
                                .tenant(booking.getTenant())
                                .property(booking.getProperty())
                                .amount(booking.getMonthlyRent())
                                .paymentType(PaymentType.RENT)
                                .paymentStatus(PaymentStatus.PENDING)
                                .dueDate(targetDate)
                                .billingMonth(billingMonth)
                                .notes("Auto-generated monthly rent for " + billingMonth)
                                .build();

                        Payment saved = paymentRepository.save(payment);
                        
                        log.info("Generated rent record {} for Tenant {}", paymentNumber, booking.getTenant().getEmail());

                        // Send reminder/alert
                        notificationService.sendRentReminder(saved);
                    }
                }
            } catch (Exception e) {
                log.error("Failed to generate rent for booking {}", booking.getId(), e);
            }
        }
    }
}
