package com.hotel.controller;

import com.hotel.dto.request.ReviewRequest;
import com.hotel.dto.response.ApiResponse;
import com.hotel.dto.response.ReviewResponse;
import com.hotel.service.ReviewService;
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
@RequestMapping("/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews")
@SecurityRequirement(name = "bearerAuth")
public class ReviewController {

    private final ReviewService reviewService;

    @GetMapping("/room/{roomId}")
    @PreAuthorize("isAuthenticated()")
    @Operation(summary = "Get reviews for a room")
    public ResponseEntity<ApiResponse<Page<ReviewResponse>>> getRoomReviews(
            @PathVariable Long roomId, @PageableDefault(size = 20) Pageable pageable) {
        return ResponseEntity.ok(ApiResponse.success(reviewService.getReviewsByRoom(roomId, pageable)));
    }

    @PostMapping
    @PreAuthorize("hasAuthority('BOOK_ROOMS')")
    @Operation(summary = "Submit a review")
    public ResponseEntity<ApiResponse<ReviewResponse>> createReview(@Valid @RequestBody ReviewRequest request) {
        return ResponseEntity.ok(ApiResponse.success(reviewService.createReview(request), "Review submitted successfully"));
    }
}
