package com.hotel.repository;

import com.hotel.entity.Review;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface ReviewRepository extends JpaRepository<Review, Long> {
    Page<Review> findByRoomId(Long roomId, Pageable pageable);
    Page<Review> findByRoomPropertyId(Long propertyId, Pageable pageable);
    boolean existsByTenantIdAndRoomId(Long tenantId, Long roomId);
}
