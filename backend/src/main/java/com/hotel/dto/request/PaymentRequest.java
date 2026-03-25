package com.hotel.dto.request;

import com.hotel.enums.PaymentType;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;
import java.time.LocalDate;

@Data
public class PaymentRequest {
    @NotNull(message = "Booking ID is required")
    private Long bookingId;

    @NotNull @Positive(message = "Amount must be positive")
    private BigDecimal amount;

    @NotNull(message = "Payment type is required")
    private PaymentType paymentType;

    private String paymentMethod;

    @NotNull(message = "Due date is required")
    private LocalDate dueDate;

    private String billingMonth;   // YYYY-MM
    private String notes;
    private BigDecimal lateFee;
    private BigDecimal discount;
}
