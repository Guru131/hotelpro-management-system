package com.hotel.controller;

import com.hotel.dto.request.RoomRequest;
import com.hotel.dto.response.ApiResponse;
import com.hotel.dto.response.RoomResponse;
import com.hotel.service.RoomService;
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
@RequestMapping("/rooms")
@RequiredArgsConstructor
@Tag(name = "Room Management")
@SecurityRequirement(name = "bearerAuth")
public class RoomController {

    private final RoomService roomService;

    @GetMapping
    @PreAuthorize("hasAuthority('VIEW_ROOMS')")
    @Operation(summary = "Get all rooms")
    public ResponseEntity<ApiResponse<Page<RoomResponse>>> getAllRooms(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(roomService.getAllRooms(pageable)));
    }

    @GetMapping("/property/{propertyId}")
    @PreAuthorize("hasAuthority('VIEW_ROOMS')")
    @Operation(summary = "Get rooms by property")
    public ResponseEntity<ApiResponse<Page<RoomResponse>>> getRoomsByProperty(
            @PathVariable Long propertyId, @PageableDefault(size = 30) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(roomService.getRoomsByProperty(propertyId, pageable)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('VIEW_ROOMS')")
    @Operation(summary = "Get room by ID")
    public ResponseEntity<ApiResponse<RoomResponse>> getRoomById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(roomService.getRoomById(id)));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('MANAGE_ROOMS')")
    @Operation(summary = "Create a room")
    public ResponseEntity<ApiResponse<RoomResponse>> createRoom(@Valid @RequestBody RoomRequest request) {
        return ResponseEntity.ok(ApiResponse.success(roomService.createRoom(request), "Room created"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAuthority('MANAGE_ROOMS')")
    @Operation(summary = "Update a room")
    public ResponseEntity<ApiResponse<RoomResponse>> updateRoom(
            @PathVariable Long id, @Valid @RequestBody RoomRequest request) {
        return ResponseEntity.ok(ApiResponse.success(roomService.updateRoom(id, request), "Room updated"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAuthority('MANAGE_ROOMS')")
    @Operation(summary = "Soft delete a room")
    public ResponseEntity<ApiResponse<Void>> deleteRoom(@PathVariable Long id) {
        roomService.deleteRoom(id);
        return ResponseEntity.ok(ApiResponse.success(null, "Room deleted"));
    }
}
