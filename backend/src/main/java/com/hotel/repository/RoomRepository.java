package com.hotel.repository;

import com.hotel.entity.Room;
import com.hotel.enums.RoomStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface RoomRepository extends JpaRepository<Room, Long> {
    Page<Room> findByPropertyId(Long propertyId, Pageable pageable);
    List<Room> findByPropertyIdAndStatus(Long propertyId, RoomStatus status);
    Page<Room> findByPropertyIdAndIsActiveTrue(Long propertyId, Pageable pageable);
    boolean existsByPropertyIdAndRoomNumber(Long propertyId, String roomNumber);

    @Query("SELECT COUNT(r) FROM Room r WHERE r.property.id = :propertyId AND r.status = :status")
    long countByPropertyIdAndStatus(@Param("propertyId") Long propertyId, @Param("status") RoomStatus status);

    @Query("SELECT COUNT(r) FROM Room r WHERE r.status = 'VACANT' AND r.isActive = true")
    long countVacantRooms();

    @Query("SELECT COUNT(r) FROM Room r WHERE r.status = 'OCCUPIED' AND r.isActive = true")
    long countOccupiedRooms();

    @Query("SELECT COUNT(r) FROM Room r WHERE r.isActive = true")
    long countActiveRooms();

    List<Room> findByPropertyIdOrderByRoomNumber(Long propertyId);
}
