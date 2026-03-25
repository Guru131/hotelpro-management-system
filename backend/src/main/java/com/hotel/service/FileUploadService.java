package com.hotel.service;

import com.hotel.exception.BadRequestException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.*;
import java.util.Arrays;
import java.util.List;

@Service
@Slf4j
public class FileUploadService {

    private final String BASE_DIR = "D:/hostel-app/";
    private final List<String> ALLOWED_EXTENSIONS = Arrays.asList("jpg", "jpeg", "pdf");
    private final long MAX_SIZE = 5 * 1024 * 1024; // 5MB

    public String saveFile(Long userId, MultipartFile file, String type) {
        if (file.isEmpty()) {
            throw new BadRequestException("Cannot upload empty file");
        }

        if (file.getSize() > MAX_SIZE) {
            throw new BadRequestException("File size exceeds 5MB limit");
        }

        String originalFilename = file.getOriginalFilename();
        if (originalFilename == null) {
            throw new BadRequestException("Invalid file name");
        }

        String ext = getExtension(originalFilename).toLowerCase();
        if (!ALLOWED_EXTENSIONS.contains(ext)) {
            throw new BadRequestException("Only JPG and PDF files are allowed");
        }

        try {
            String userDir = BASE_DIR + userId + "/";
            Path dirPath = Paths.get(userDir);
            if (!Files.exists(dirPath)) {
                Files.createDirectories(dirPath);
            }

            String newFileName = type + "_" + System.currentTimeMillis() + "." + ext;
            if (type.equals("profile")) {
                newFileName = "profile." + ext;
            } else if (type.equals("id-proof")) {
                newFileName = "id-proof." + ext;
            }

            Path targetLocation = dirPath.resolve(newFileName);
            
            // Delete existing file of same exact name if exists
            Files.deleteIfExists(targetLocation);

            Files.copy(file.getInputStream(), targetLocation, StandardCopyOption.REPLACE_EXISTING);
            return targetLocation.toAbsolutePath().toString();

        } catch (IOException ex) {
            log.error("Failed to store file", ex);
            throw new RuntimeException("Could not store file. Please try again!", ex);
        }
    }

    private String getExtension(String filename) {
        int i = filename.lastIndexOf('.');
        if (i > 0) {
            return filename.substring(i + 1);
        }
        return "";
    }
}
