package com.hotel.repository;

import com.hotel.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Long> {
    List<Document> findByUserId(Long userId);
    void deleteByUserIdAndDocumentType(Long userId, String documentType);
}
