package com.hotel.dto.response;

import com.hotel.enums.BookingStatus;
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
public class BookingResponse {
    private Long id;
    private String bookingNumber;
    private Long tenantId;
    private String tenantName;
    private String tenantEmail;
    private String tenantPhone;
    private Long roomId;
    private String roomNumber;
    private Long bedId;
    private Long propertyId;
    private String propertyName;
    private LocalDate checkInDate;
    private LocalDate checkOutDate;
    private LocalDateTime actualCheckIn;
    private LocalDateTime actualCheckOut;
    private BigDecimal monthlyRent;
    private BigDecimal securityDeposit;
    private BigDecimal advanceAmount;
    private BookingStatus status;
    private String purpose;
    private Long approvedById;
    private String approvedByName;
    private LocalDateTime approvedAt;
    private String remarks;
    private LocalDateTime createdAt;
}
