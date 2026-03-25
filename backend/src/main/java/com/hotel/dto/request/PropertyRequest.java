package com.hotel.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class PropertyRequest {
    @NotBlank(message = "Property name is required")
    private String name;

    @NotBlank(message = "Property type is required")
    private String type;  // HOSTEL, PG, HOTEL, APARTMENT

    @NotBlank(message = "Address is required")
    private String address;

    @NotBlank(message = "City is required")
    private String city;

    private String state;
    private String pincode;
    private String contactPhone;
    private String contactEmail;
    private Integer totalFloors;
    private String description;
    private String amenities;
    private String photoUrl;

    @NotNull(message = "Owner ID is required")
    private Long ownerId;
}
