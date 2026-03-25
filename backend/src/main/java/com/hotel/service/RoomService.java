package com.hotel.service;

import com.hotel.dto.request.RoomRequest;
import com.hotel.dto.response.RoomResponse;
import com.hotel.entity.Floor;
import com.hotel.entity.Property;
import com.hotel.entity.Room;
import com.hotel.exception.BadRequestException;
import com.hotel.exception.ResourceNotFoundException;
import com.hotel.repository.FloorRepository;
import com.hotel.repository.PropertyRepository;
import com.hotel.repository.RoomRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class RoomService {

    private final RoomRepository roomRepository;
    private final PropertyRepository propertyRepository;
    private final FloorRepository floorRepository;

    public Page<RoomResponse> getRoomsByProperty(Long propertyId, Pageable pageable) {
        return roomRepository.findByPropertyIdAndIsActiveTrue(propertyId, pageable).map(this::toResponse);
    }

    public Page<RoomResponse> getAllRooms(Pageable pageable) {
        return roomRepository.findAll(pageable).map(this::toResponse);
    }

    public RoomResponse getRoomById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public RoomResponse createRoom(RoomRequest request) {
        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property", "id", request.getPropertyId()));

        if (roomRepository.existsByPropertyIdAndRoomNumber(request.getPropertyId(), request.getRoomNumber())) {
            throw new BadRequestException("Room number already exists in this property: " + request.getRoomNumber());
        }

        Floor floor = null;
        if (request.getFloorId() != null) {
            floor = floorRepository.findById(request.getFloorId())
                    .orElseThrow(() -> new ResourceNotFoundException("Floor", "id", request.getFloorId()));
        }

        Room room = Room.builder()
                .property(property)
                .floor(floor)
                .roomNumber(request.getRoomNumber())
                .roomType(request.getRoomType())
                .acType(request.getAcType())
                .capacity(request.getCapacity())
                .monthlyRent(request.getMonthlyRent())
                .securityDeposit(request.getSecurityDeposit())
                .amenities(request.getAmenities())
                .description(request.getDescription())
                .photoUrl(request.getPhotoUrl())
                .isActive(true)
                .build();

        return toResponse(roomRepository.save(room));
    }

    @Transactional
    public RoomResponse updateRoom(Long id, RoomRequest request) {
        Room room = findById(id);
        room.setRoomNumber(request.getRoomNumber());
        room.setRoomType(request.getRoomType());
        room.setAcType(request.getAcType());
        room.setCapacity(request.getCapacity());
        room.setMonthlyRent(request.getMonthlyRent());
        room.setSecurityDeposit(request.getSecurityDeposit());
        room.setAmenities(request.getAmenities());
        room.setDescription(request.getDescription());
        room.setPhotoUrl(request.getPhotoUrl());
        return toResponse(roomRepository.save(room));
    }

    @Transactional
    public void deleteRoom(Long id) {
        Room room = findById(id);
        room.setIsActive(false);
        roomRepository.save(room);
    }

    private Room findById(Long id) {
        return roomRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Room", "id", id));
    }

    public RoomResponse toResponse(Room r) {
        return RoomResponse.builder()
                .id(r.getId())
                .propertyId(r.getProperty().getId())
                .propertyName(r.getProperty().getName())
                .floorId(r.getFloor() != null ? r.getFloor().getId() : null)
                .floorNumber(r.getFloor() != null ? r.getFloor().getFloorNumber() : null)
                .roomNumber(r.getRoomNumber())
                .roomType(r.getRoomType())
                .acType(r.getAcType())
                .capacity(r.getCapacity())
                .monthlyRent(r.getMonthlyRent())
                .securityDeposit(r.getSecurityDeposit())
                .status(r.getStatus())
                .amenities(r.getAmenities())
                .description(r.getDescription())
                .photoUrl(r.getPhotoUrl())
                .isActive(r.getIsActive())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
