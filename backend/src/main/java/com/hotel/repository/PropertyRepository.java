package com.hotel.repository;

import com.hotel.entity.Property;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PropertyRepository extends JpaRepository<Property, Long> {
    Page<Property> findByIsActiveTrue(Pageable pageable);
    List<Property> findByOwnerIdAndIsActiveTrue(Long ownerId);
    Page<Property> findByCityContainingIgnoreCaseAndIsActiveTrue(String city, Pageable pageable);

    @Query("SELECT COUNT(p) FROM Property p WHERE p.isActive = true")
    long countActive();
}
