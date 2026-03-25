package com.hotel.dto.response;

import com.hotel.enums.PaymentStatus;
import com.hotel.enums.PaymentType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PaymentResponse {
    private Long id;
    private String paymentNumber;
    private Long bookingId;
    private Long tenantId;
    private String tenantName;
    private Long propertyId;
    private String propertyName;
    private BigDecimal amount;
    private PaymentType paymentType;
    private String paymentMethod;
    private PaymentStatus paymentStatus;
    private LocalDate dueDate;
    private LocalDateTime paidDate;
    private String billingMonth;
    private String transactionId;
    private String upiQrCode;
    private BigDecimal lateFee;
    private BigDecimal discount;
    private String notes;
    private LocalDateTime createdAt;
}
