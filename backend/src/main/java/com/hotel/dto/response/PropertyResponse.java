package com.hotel.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class PropertyResponse {
    private Long id;
    private String name;
    private String type;
    private String address;
    private String city;
    private String state;
    private String pincode;
    private String contactPhone;
    private String contactEmail;
    private Integer totalFloors;
    private String description;
    private String amenities;
    private String photoUrl;
    private Long ownerId;
    private String ownerName;
    private Boolean isActive;
    private Integer totalRooms;
    private Integer vacantRooms;
    private Integer occupiedRooms;
    private LocalDateTime createdAt;
}
