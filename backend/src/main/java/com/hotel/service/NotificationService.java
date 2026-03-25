package com.hotel.service;

import com.hotel.dto.request.NotificationRequest;
import com.hotel.entity.*;
import com.hotel.enums.NotificationChannel;
import com.hotel.enums.NotificationType;
import com.hotel.exception.ResourceNotFoundException;
import com.hotel.repository.NotificationRepository;
import com.hotel.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationService {

    private final NotificationRepository notificationRepository;
    private final UserRepository userRepository;
    private final JavaMailSender mailSender;

    @Value("${spring.mail.username}")
    private String fromEmail;

    @Value("${twilio.enabled:false}")
    private boolean twilioEnabled;

    public Page<Notification> getNotificationsByUser(Long userId, Pageable pageable) {
        return notificationRepository.findByUserId(userId, pageable);
    }

    public long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndStatus(userId, "SENT");
    }

    @Transactional
    public int markAllRead(Long userId) {
        return notificationRepository.markAllReadForUser(userId);
    }

    @Transactional
    public Notification sendCustomNotification(NotificationRequest request) {
        User user = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getUserId()));

        Notification notification = Notification.builder()
                .user(user)
                .title(request.getTitle())
                .message(request.getMessage())
                .type(request.getType())
                .channel(request.getChannel())
                .status("PENDING")
                .build();

        Notification saved = notificationRepository.save(notification);
        dispatchNotification(saved, user);
        return saved;
    }

    public void sendBookingConfirmation(Booking booking) {
        String title = "Booking Confirmed - " + booking.getBookingNumber();
        String message = String.format(
                "Dear %s,\n\nYour booking has been confirmed!\n" +
                "Booking No: %s\nRoom: %s\nCheck-in: %s\nMonthly Rent: ₹%s\n\nThank you!",
                booking.getTenant().getName(),
                booking.getBookingNumber(),
                booking.getRoom().getRoomNumber(),
                booking.getCheckInDate(),
                booking.getMonthlyRent());

        createAndSend(booking.getTenant(), title, message, NotificationType.BOOKING_CONFIRMATION,
                NotificationChannel.EMAIL, null, booking, null);
    }

    public void sendPaymentReceipt(Payment payment) {
        String title = "Payment Receipt - " + payment.getPaymentNumber();
        String message = String.format(
                "Dear %s,\n\nPayment received!\nAmount: ₹%s\nFor: %s\nTransaction ID: %s\n\nThank you!",
                payment.getTenant().getName(),
                payment.getAmount(),
                payment.getBillingMonth(),
                payment.getTransactionId());

        createAndSend(payment.getTenant(), title, message, NotificationType.PAYMENT_RECEIPT,
                NotificationChannel.EMAIL, null, null, payment);
    }

    public void sendRentReminder(Payment payment) {
        String title = "Rent Reminder - Due Tomorrow";
        String message = String.format(
                "Dear %s,\n\nThis is a reminder that your rent of ₹%s is due tomorrow (%s).\n" +
                "Please ensure timely payment to avoid late fees.\n\nThank you!",
                payment.getTenant().getName(),
                payment.getAmount(),
                payment.getDueDate());

        createAndSend(payment.getTenant(), title, message, NotificationType.RENT_REMINDER,
                NotificationChannel.EMAIL, null, null, payment);
    }

    private void createAndSend(User user, String title, String message, NotificationType type,
                                NotificationChannel channel, Property property, Booking booking, Payment payment) {
        Notification notification = Notification.builder()
                .user(user)
                .property(property)
                .booking(booking)
                .payment(payment)
                .title(title)
                .message(message)
                .type(type)
                .channel(channel)
                .status("PENDING")
                .build();

        Notification saved = notificationRepository.save(notification);
        dispatchNotification(saved, user);
    }

    private void dispatchNotification(Notification notification, User user) {
        try {
            switch (notification.getChannel()) {
                case EMAIL -> sendEmail(user.getEmail(), notification.getTitle(), notification.getMessage());
                case WHATSAPP -> sendWhatsApp(user.getPhone(), notification.getMessage());
                case SMS -> sendSms(user.getPhone(), notification.getMessage());
                case IN_APP -> { /* stored in DB, client polls */ }
            }
            notification.setStatus("SENT");
            notification.setSentAt(LocalDateTime.now());
        } catch (Exception e) {
            log.error("Failed to dispatch notification to {}: {}", user.getEmail(), e.getMessage());
            notification.setStatus("FAILED");
            notification.setErrorMessage(e.getMessage());
        }
        notificationRepository.save(notification);
    }

    private void sendEmail(String to, String subject, String body) {
        try {
            SimpleMailMessage msg = new SimpleMailMessage();
            msg.setFrom(fromEmail);
            msg.setTo(to);
            msg.setSubject(subject);
            msg.setText(body);
            mailSender.send(msg);
            log.info("Email sent to {}", to);
        } catch (Exception e) {
            log.error("Email send failed to {}: {}", to, e.getMessage());
            throw e;
        }
    }

    private void sendWhatsApp(String phone, String message) {
        if (!twilioEnabled) {
            log.info("[STUB] WhatsApp to {}: {}", phone, message.substring(0, Math.min(50, message.length())));
            return;
        }
        // Twilio WhatsApp integration (requires account SID, auth token)
        log.info("Sending WhatsApp to {}", phone);
    }

    private void sendSms(String phone, String message) {
        log.info("[STUB] SMS to {}: {}", phone, message.substring(0, Math.min(50, message.length())));
    }
}
