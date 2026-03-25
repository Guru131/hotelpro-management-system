package com.hotel.dto.response;

import com.hotel.enums.AcType;
import com.hotel.enums.RoomStatus;
import com.hotel.enums.RoomType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class RoomResponse {
    private Long id;
    private Long propertyId;
    private String propertyName;
    private Long floorId;
    private Integer floorNumber;
    private String roomNumber;
    private RoomType roomType;
    private AcType acType;
    private Integer capacity;
    private BigDecimal monthlyRent;
    private BigDecimal securityDeposit;
    private RoomStatus status;
    private String amenities;
    private String description;
    private String photoUrl;
    private Boolean isActive;
    private LocalDateTime createdAt;
}
