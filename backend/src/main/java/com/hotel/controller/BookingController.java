package com.hotel.controller;

import com.hotel.dto.request.BookingRequest;
import com.hotel.dto.response.ApiResponse;
import com.hotel.dto.response.BookingResponse;
import com.hotel.service.BookingService;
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
import java.security.Principal;

@RestController
@RequestMapping("/bookings")
@RequiredArgsConstructor
@Tag(name = "Booking Management")
@SecurityRequirement(name = "bearerAuth")
public class BookingController {

    private final BookingService bookingService;

    @GetMapping
    @PreAuthorize("hasAuthority('VIEW_BOOKINGS')")
    @Operation(summary = "Get all bookings")
    public ResponseEntity<ApiResponse<Page<BookingResponse>>> getAllBookings(@PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getAllBookings(pageable)));
    }

    @GetMapping("/property/{propertyId}")
    @PreAuthorize("hasAuthority('VIEW_BOOKINGS')")
    @Operation(summary = "Get bookings by property")
    public ResponseEntity<ApiResponse<Page<BookingResponse>>> getByProperty(
            @PathVariable Long propertyId, @PageableDefault Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getBookingsByProperty(propertyId, pageable)));
    }

    @GetMapping("/tenant/{tenantId}")
    @PreAuthorize("hasAuthority('VIEW_BOOKINGS')")
    @Operation(summary = "Get bookings by tenant")
    public ResponseEntity<ApiResponse<Page<BookingResponse>>> getByTenant(
            @PathVariable Long tenantId, @PageableDefault Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getBookingsByTenant(tenantId, pageable)));
    }

    @GetMapping("/{id}")
    @PreAuthorize("hasAuthority('VIEW_BOOKINGS')")
    @Operation(summary = "Get booking by ID")
    public ResponseEntity<ApiResponse<BookingResponse>> getById(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.getBookingById(id)));
    }

    @PostMapping
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Create a booking")
    public ResponseEntity<ApiResponse<BookingResponse>> createBooking(@Valid @RequestBody BookingRequest request) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.createBooking(request), "Booking request created successfully"));
    }

    @PutMapping("/{id}/approve")
    @PreAuthorize("hasAuthority('MANAGE_BOOKINGS')")
    @Operation(summary = "Approve a pending booking")
    public ResponseEntity<ApiResponse<BookingResponse>> approveBooking(
            @PathVariable Long id, Principal principal, @RequestParam(required = false) String remarks) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.approveBooking(id, principal.getName(), remarks), "Booking approved"));
    }

    @PutMapping("/{id}/reject")
    @PreAuthorize("hasAuthority('MANAGE_BOOKINGS')")
    @Operation(summary = "Reject a pending booking")
    public ResponseEntity<ApiResponse<BookingResponse>> rejectBooking(
            @PathVariable Long id, Principal principal, @RequestParam(required = false) String remarks) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.rejectBooking(id, principal.getName(), remarks), "Booking rejected"));
    }

    @PatchMapping("/{id}/check-in")
    @PreAuthorize("hasAuthority('MANAGE_BOOKINGS')")
    @Operation(summary = "Check-in a tenant")
    public ResponseEntity<ApiResponse<BookingResponse>> checkIn(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.checkIn(id), "Check-in successful"));
    }

    @PatchMapping("/{id}/check-out")
    @PreAuthorize("hasAuthority('MANAGE_BOOKINGS')")
    @Operation(summary = "Check-out a tenant")
    public ResponseEntity<ApiResponse<BookingResponse>> checkOut(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.checkOut(id), "Check-out successful"));
    }

    @PatchMapping("/{id}/cancel")
    @PreAuthorize("hasAuthority('MANAGE_BOOKINGS')")
    @Operation(summary = "Cancel a booking")
    public ResponseEntity<ApiResponse<BookingResponse>> cancel(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(bookingService.cancelBooking(id), "Booking cancelled"));
    }
}
