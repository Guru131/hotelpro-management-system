package com.hotel.service;

import com.hotel.dto.request.PaymentRequest;
import com.hotel.dto.response.PaymentResponse;
import com.hotel.entity.*;
import com.hotel.enums.PaymentStatus;
import com.hotel.enums.PaymentType;
import com.hotel.exception.BadRequestException;
import com.hotel.exception.ResourceNotFoundException;
import com.hotel.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.time.YearMonth;
import java.time.format.DateTimeFormatter;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Slf4j
@Transactional(readOnly = true)
public class PaymentService {

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final PropertyRepository propertyRepository;
    private final NotificationService notificationService;

    public Page<PaymentResponse> getAllPayments(Pageable pageable) {
        return paymentRepository.findAll(pageable).map(this::toResponse);
    }

    public Page<PaymentResponse> getPaymentsByTenant(Long tenantId, Pageable pageable) {
        return paymentRepository.findByTenantId(tenantId, pageable).map(this::toResponse);
    }

    public Page<PaymentResponse> getPaymentsByProperty(Long propertyId, Pageable pageable) {
        return paymentRepository.findByPropertyId(propertyId, pageable).map(this::toResponse);
    }

    public PaymentResponse getPaymentById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public PaymentResponse createPayment(PaymentRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", request.getBookingId()));

        String billingMonth = request.getBillingMonth() != null
                ? request.getBillingMonth()
                : YearMonth.now().toString();  // YYYY-MM

        if (request.getPaymentType() == PaymentType.RENT
                && paymentRepository.existsByBookingIdAndBillingMonth(booking.getId(), billingMonth)) {
            throw new BadRequestException("Rent for month " + billingMonth + " already generated");
        }

        String paymentNumber = "PAY-" + DateTimeFormatter.ofPattern("yyyyMMdd").format(LocalDateTime.now())
                + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        Payment payment = Payment.builder()
                .paymentNumber(paymentNumber)
                .booking(booking)
                .tenant(booking.getTenant())
                .property(booking.getProperty())
                .amount(request.getAmount())
                .paymentType(request.getPaymentType())
                .paymentMethod(request.getPaymentMethod())
                .paymentStatus(PaymentStatus.PENDING)
                .dueDate(request.getDueDate())
                .billingMonth(billingMonth)
                .notes(request.getNotes())
                .lateFee(request.getLateFee() != null ? request.getLateFee() : BigDecimal.ZERO)
                .discount(request.getDiscount() != null ? request.getDiscount() : BigDecimal.ZERO)
                .build();

        return toResponse(paymentRepository.save(payment));
    }

    @Transactional
    public PaymentResponse markAsPaid(Long paymentId, String transactionId, String paymentMethod) {
        Payment payment = findById(paymentId);
        if (payment.getPaymentStatus() == PaymentStatus.PAID) {
            throw new BadRequestException("Payment is already marked as paid");
        }
        payment.setPaymentStatus(PaymentStatus.PAID);
        payment.setPaidDate(LocalDateTime.now());
        payment.setTransactionId(transactionId);
        payment.setPaymentMethod(paymentMethod);

        Payment saved = paymentRepository.save(payment);

        // Send receipt notification
        notificationService.sendPaymentReceipt(saved);

        return toResponse(saved);
    }

    @Transactional
    public PaymentResponse updatePaymentStatus(Long id, PaymentStatus status) {
        Payment payment = findById(id);
        payment.setPaymentStatus(status);
        if (status == PaymentStatus.PAID) {
            payment.setPaidDate(LocalDateTime.now());
        }
        return toResponse(paymentRepository.save(payment));
    }

    private Payment findById(Long id) {
        return paymentRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payment", "id", id));
    }

    public PaymentResponse toResponse(Payment p) {
        return PaymentResponse.builder()
                .id(p.getId())
                .paymentNumber(p.getPaymentNumber())
                .bookingId(p.getBooking().getId())
                .tenantId(p.getTenant().getId())
                .tenantName(p.getTenant().getName())
                .propertyId(p.getProperty().getId())
                .propertyName(p.getProperty().getName())
                .amount(p.getAmount())
                .paymentType(p.getPaymentType())
                .paymentMethod(p.getPaymentMethod())
                .paymentStatus(p.getPaymentStatus())
                .dueDate(p.getDueDate())
                .paidDate(p.getPaidDate())
                .billingMonth(p.getBillingMonth())
                .transactionId(p.getTransactionId())
                .upiQrCode(p.getUpiQrCode())
                .lateFee(p.getLateFee())
                .discount(p.getDiscount())
                .notes(p.getNotes())
                .createdAt(p.getCreatedAt())
                .build();
    }
}
