package com.hotel.controller;

import com.hotel.dto.request.PropertyRequest;
import com.hotel.dto.response.ApiResponse;
import com.hotel.dto.response.PropertyResponse;
import com.hotel.service.PropertyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/properties")
@RequiredArgsConstructor
@Tag(name = "Property Management")
@SecurityRequirement(name = "bearerAuth")
public class PropertyController {

    private final PropertyService propertyService;

    @GetMapping
    @Operation(summary = "Get all active properties")
    public ResponseEntity<ApiResponse<Page<PropertyResponse>>> getAllProperties(
            @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(propertyService.getAllProperties(pageable)));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get property by ID")
    public ResponseEntity<ApiResponse<PropertyResponse>> getPropertyById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(propertyService.getPropertyById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('MANAGE_PROPERTIES')")
    @Operation(summary = "Create a new property")
    public ResponseEntity<ApiResponse<PropertyResponse>> createProperty(@Valid @RequestBody PropertyRequest request) {
        return ResponseEntity.ok(ApiResponse.success(propertyService.createProperty(request), "Property created"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('MANAGE_PROPERTIES')")
    @Operation(summary = "Update property")
    public ResponseEntity<ApiResponse<PropertyResponse>> updateProperty(
            @PathVariable Long id, @Valid @RequestBody PropertyRequest request) {
        return ResponseEntity.ok(ApiResponse.success(propertyService.updateProperty(id, request), "Property updated"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('MANAGE_PROPERTIES')")
    @Operation(summary = "Soft delete property")
    public ResponseEntity<ApiResponse<Void>> deleteProperty(@PathVariable Long id) {
        propertyService.deleteProperty(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Property deleted"));
    }
}
