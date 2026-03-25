package com.hotel.service;

import com.hotel.dto.request.ReviewRequest;
import com.hotel.dto.response.ReviewResponse;
import com.hotel.entity.Booking;
import com.hotel.entity.Review;
import com.hotel.entity.Room;
import com.hotel.entity.User;
import com.hotel.exception.BadRequestException;
import com.hotel.exception.ResourceNotFoundException;
import com.hotel.repository.BookingRepository;
import com.hotel.repository.ReviewRepository;
import com.hotel.repository.RoomRepository;
import com.hotel.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final RoomRepository roomRepository;
    private final UserRepository userRepository;
    private final BookingRepository bookingRepository;

    public Page<ReviewResponse> getReviewsByRoom(Long roomId, Pageable pageable) {
        return reviewRepository.findByRoomId(roomId, pageable).map(this::toResponse);
    }

    public Page<ReviewResponse> getReviewsByProperty(Long propertyId, Pageable pageable) {
        return reviewRepository.findByRoomPropertyId(propertyId, pageable).map(this::toResponse);
    }

    @Transactional
    public ReviewResponse createReview(ReviewRequest request) {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        User tenant = userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", email));

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Room", "id", request.getRoomId()));

        Booking booking = null;
        if (request.getBookingId() != null) {
            booking = bookingRepository.findById(request.getBookingId()).orElse(null);
        }

        if (reviewRepository.existsByTenantIdAndRoomId(tenant.getId(), room.getId())) {
            throw new BadRequestException("You have already reviewed this room.");
        }

        Review review = Review.builder()
                .room(room)
                .tenant(tenant)
                .booking(booking)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        return toResponse(reviewRepository.save(review));
    }

    private ReviewResponse toResponse(Review r) {
        return ReviewResponse.builder()
                .id(r.getId())
                .roomId(r.getRoom().getId())
                .tenantId(r.getTenant().getId())
                .tenantName(r.getTenant().getName())
                // Assuming photoUrl will be fetched from document logic optionally, or left empty
                .tenantPhotoUrl(null) 
                .bookingId(r.getBooking() != null ? r.getBooking().getId() : null)
                .rating(r.getRating())
                .comment(r.getComment())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
