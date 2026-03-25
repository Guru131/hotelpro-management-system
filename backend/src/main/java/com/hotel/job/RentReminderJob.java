package com.hotel.job;

import com.hotel.entity.Payment;
import com.hotel.repository.PaymentRepository;
import com.hotel.service.NotificationService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.List;

@Component
@RequiredArgsConstructor
@Slf4j
public class RentReminderJob {

    private final PaymentRepository paymentRepository;
    private final NotificationService notificationService;

    /**
     * Runs every day at 9 AM to send reminders for rent due tomorrow
     * Cron: 0 0 9 * * MON-SUN
     */
    @Scheduled(cron = "0 0 9 * * *")
    public void sendRentReminders() {
        log.info("[CRON] Running rent reminder job...");
        LocalDate tomorrow = LocalDate.now().plusDays(1);
        List<Payment> duePayments = paymentRepository.findPaymentsDueTomorrow(tomorrow);

        log.info("[CRON] Found {} payments due tomorrow", duePayments.size());
        for (Payment payment : duePayments) {
            try {
                notificationService.sendRentReminder(payment);
                log.info("[CRON] Reminder sent for payment {} to {}",
                        payment.getPaymentNumber(), payment.getTenant().getEmail());
            } catch (Exception e) {
                log.error("[CRON] Failed to send reminder for payment {}: {}",
                        payment.getPaymentNumber(), e.getMessage());
            }
        }
    }

    /**
     * Runs every day at midnight to mark overdue payments
     */
    @Scheduled(cron = "0 0 0 * * *")
    public void markOverduePayments() {
        log.info("[CRON] Checking for overdue payments...");
        LocalDate today = LocalDate.now();
        List<Payment> overduePayments = paymentRepository.findOverduePayments(today);

        for (Payment payment : overduePayments) {
            try {
                payment.setPaymentStatus(com.hotel.enums.PaymentStatus.OVERDUE);
                paymentRepository.save(payment);
            } catch (Exception e) {
                log.error("[CRON] Failed to mark payment {} as overdue: {}",
                        payment.getPaymentNumber(), e.getMessage());
            }
        }
        log.info("[CRON] Marked {} payments as OVERDUE", overduePayments.size());
    }
}
