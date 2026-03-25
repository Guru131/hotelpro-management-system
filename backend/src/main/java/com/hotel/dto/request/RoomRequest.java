package com.hotel.dto.request;

import com.hotel.enums.AcType;
import com.hotel.enums.RoomType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class RoomRequest {
    @NotNull(message = "Property ID is required")
    private Long propertyId;

    private Long floorId;

    @NotBlank(message = "Room number is required")
    private String roomNumber;

    @NotNull(message = "Room type is required")
    private RoomType roomType;

    @NotNull(message = "AC type is required")
    private AcType acType;

    @NotNull @Positive(message = "Capacity must be positive")
    private Integer capacity;

    @NotNull @Positive(message = "Monthly rent must be positive")
    private BigDecimal monthlyRent;

    private BigDecimal securityDeposit;
    private String amenities;
    private String description;
    private String photoUrl;
}
