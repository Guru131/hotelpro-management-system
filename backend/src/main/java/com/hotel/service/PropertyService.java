package com.hotel.service;

import com.hotel.dto.request.PropertyRequest;
import com.hotel.dto.response.PropertyResponse;
import com.hotel.entity.Property;
import com.hotel.entity.User;
import com.hotel.exception.ResourceNotFoundException;
import com.hotel.repository.PropertyRepository;
import com.hotel.repository.RoomRepository;
import com.hotel.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class PropertyService {

    private final PropertyRepository propertyRepository;
    private final UserRepository userRepository;
    private final RoomRepository roomRepository;

    public Page<PropertyResponse> getAllProperties(Pageable pageable) {
        return propertyRepository.findByIsActiveTrue(pageable).map(this::toResponse);
    }

    public PropertyResponse getPropertyById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public PropertyResponse createProperty(PropertyRequest request) {
        User owner = userRepository.findById(request.getOwnerId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getOwnerId()));

        Property property = Property.builder()
                .name(request.getName())
                .type(request.getType())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .pincode(request.getPincode())
                .contactPhone(request.getContactPhone())
                .contactEmail(request.getContactEmail())
                .totalFloors(request.getTotalFloors() != null ? request.getTotalFloors() : 1)
                .description(request.getDescription())
                .amenities(request.getAmenities())
                .photoUrl(request.getPhotoUrl())
                .owner(owner)
                .isActive(true)
                .build();

        return toResponse(propertyRepository.save(property));
    }

    @Transactional
    public PropertyResponse updateProperty(Long id, PropertyRequest request) {
        Property property = findById(id);
        User owner = userRepository.findById(request.getOwnerId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getOwnerId()));

        property.setName(request.getName());
        property.setType(request.getType());
        property.setAddress(request.getAddress());
        property.setCity(request.getCity());
        property.setState(request.getState());
        property.setPincode(request.getPincode());
        property.setContactPhone(request.getContactPhone());
        property.setContactEmail(request.getContactEmail());
        property.setTotalFloors(request.getTotalFloors());
        property.setDescription(request.getDescription());
        property.setAmenities(request.getAmenities());
        property.setPhotoUrl(request.getPhotoUrl());
        property.setOwner(owner);

        return toResponse(propertyRepository.save(property));
    }

    @Transactional
    public void deleteProperty(Long id) {
        Property property = findById(id);
        property.setIsActive(false);
        propertyRepository.save(property);
    }

    private Property findById(Long id) {
        return propertyRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Property", "id", id));
    }

    public PropertyResponse toResponse(Property p) {
        long total = roomRepository.findByPropertyIdOrderByRoomNumber(p.getId()).size();
        long vacant = roomRepository.countByPropertyIdAndStatus(p.getId(), com.hotel.enums.RoomStatus.VACANT);
        long occupied = roomRepository.countByPropertyIdAndStatus(p.getId(), com.hotel.enums.RoomStatus.OCCUPIED);

        return PropertyResponse.builder()
                .id(p.getId())
                .name(p.getName())
                .type(p.getType())
                .address(p.getAddress())
                .city(p.getCity())
                .state(p.getState())
                .pincode(p.getPincode())
                .contactPhone(p.getContactPhone())
                .contactEmail(p.getContactEmail())
                .totalFloors(p.getTotalFloors())
                .description(p.getDescription())
                .amenities(p.getAmenities())
                .photoUrl(p.getPhotoUrl())
                .ownerId(p.getOwner().getId())
                .ownerName(p.getOwner().getName())
                .isActive(p.getIsActive())
                .totalRooms((int) total)
                .vacantRooms((int) vacant)
                .occupiedRooms((int) occupied)
                .createdAt(p.getCreatedAt())
                .build();
    }
}
