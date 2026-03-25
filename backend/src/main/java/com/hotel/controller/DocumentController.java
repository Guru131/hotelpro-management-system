package com.hotel.controller;

import com.hotel.dto.response.ApiResponse;
import com.hotel.entity.Document;
import com.hotel.entity.User;
import com.hotel.exception.ResourceNotFoundException;
import com.hotel.repository.DocumentRepository;
import com.hotel.repository.UserRepository;
import com.hotel.service.FileUploadService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.annotation.Transactional;

import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/documents")
@RequiredArgsConstructor
@Tag(name = "Document Management")
@SecurityRequirement(name = "bearerAuth")
public class DocumentController {

    private final FileUploadService fileUploadService;
    private final DocumentRepository documentRepository;
    private final UserRepository userRepository;

    @PostMapping("/upload/{userId}")
    @PreAuthorize("hasAuthority('MANAGE_USERS') or #userId == authentication.principal.id") // We'll rely on service logic for strict security later or keep it authenticated
    @Operation(summary = "Upload User Document (Profile Photo / ID Proof)")
    @Transactional
    public ResponseEntity<ApiResponse<String>> uploadDocument(
            @PathVariable Long userId,
            @RequestParam("file") MultipartFile file,
            @RequestParam("type") String type) {
        
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", userId));

        // Save physical file
        String filePath = fileUploadService.saveFile(userId, file, type);
        
        // Save to DB
        documentRepository.deleteByUserIdAndDocumentType(userId, type.toUpperCase());

        Document doc = Document.builder()
                .user(user)
                .documentType(type.toUpperCase())
                .filePath(filePath)
                .fileName(file.getOriginalFilename())
                .build();
        documentRepository.save(doc);

        // Update User table if necessary
        if (type.equalsIgnoreCase("profile")) {
            user.setProfilePhoto(filePath);
            userRepository.save(user);
        }

        return ResponseEntity.ok(ApiResponse.success(filePath, "File uploaded successfully"));
    }

    @GetMapping("/user/{userId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get user documents")
    public ResponseEntity<ApiResponse<List<Document>>> getUserDocuments(@PathVariable Long userId) {
        return ResponseEntity.ok(ApiResponse.success(documentRepository.findByUserId(userId)));
    }

    @GetMapping("/download/{docId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Download a document")
    public ResponseEntity<Resource> downloadDocument(@PathVariable Long docId) {
        Document doc = documentRepository.findById(docId)
                .orElseThrow(() -> new ResourceNotFoundException("Document", "id", docId));

        try {
            Path path = Paths.get(doc.getFilePath());
            Resource resource = new UrlResource(path.toUri());

            if (resource.exists() || resource.isReadable()) {
                String contentType = "application/octet-stream";
                if (doc.getFilePath().toLowerCase().endsWith(".pdf")) {
                    contentType = "application/pdf";
                } else if (doc.getFilePath().toLowerCase().endsWith(".jpg") || doc.getFilePath().toLowerCase().endsWith(".jpeg")) {
                    contentType = "image/jpeg";
                }

                return ResponseEntity.ok()
                        .contentType(MediaType.parseMediaType(contentType))
                        .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"" + doc.getFileName() + "\"")
                        .body(resource);
            } else {
                throw new RuntimeException("Could not read the file!");
            }
        } catch (Exception e) {
            throw new RuntimeException("Error: " + e.getMessage());
        }
    }
}
