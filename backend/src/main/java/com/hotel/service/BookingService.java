package com.hotel.service;

import com.hotel.dto.request.BookingRequest;
import com.hotel.dto.response.BookingResponse;
import com.hotel.entity.*;
import com.hotel.enums.BookingStatus;
import com.hotel.enums.RoomStatus;
import com.hotel.exception.BadRequestException;
import com.hotel.exception.ResourceNotFoundException;
import com.hotel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class BookingService {

    private final BookingRepository bookingRepository;
    private final UserRepository userRepository;
    private final RoomRepository roomRepository;
    private final BedRepository bedRepository;
    private final PropertyRepository propertyRepository;
    private final NotificationService notificationService;

    public Page<BookingResponse> getAllBookings(Pageable pageable) {
        return bookingRepository.findAll(pageable).map(this::toResponse);
    }

    public Page<BookingResponse> getBookingsByProperty(Long propertyId, Pageable pageable) {
        return bookingRepository.findByPropertyId(propertyId, pageable).map(this::toResponse);
    }

    public Page<BookingResponse> getBookingsByTenant(Long tenantId, Pageable pageable) {
        return bookingRepository.findByTenantId(tenantId, pageable).map(this::toResponse);
    }

    public BookingResponse getBookingById(Long id) {
        return toResponse(findById(id));
    }

    @Transactional
    public BookingResponse createBooking(BookingRequest request) {
        if (request.getCheckOutDate() != null && !request.getCheckOutDate().isAfter(request.getCheckInDate())) {
            throw new BadRequestException("Check-out date must be after check-in date");
        }

        Room room = roomRepository.findById(request.getRoomId())
                .orElseThrow(() -> new ResourceNotFoundException("Room", "id", request.getRoomId()));

        // Check room availability
        boolean roomBusy = bookingRepository.existsByRoomIdAndStatusIn(
                request.getRoomId(), List.of(BookingStatus.PENDING, BookingStatus.APPROVED, BookingStatus.RESERVED, BookingStatus.OCCUPIED));
        if (roomBusy) {
            throw new BadRequestException("Room is not available for booking");
        }

        User tenant = userRepository.findById(request.getTenantId())
                .orElseThrow(() -> new ResourceNotFoundException("User", "id", request.getTenantId()));
        Property property = propertyRepository.findById(request.getPropertyId())
                .orElseThrow(() -> new ResourceNotFoundException("Property", "id", request.getPropertyId()));

        Bed bed = null;
        if (request.getBedId() != null) {
            bed = bedRepository.findById(request.getBedId())
                    .orElseThrow(() -> new ResourceNotFoundException("Bed", "id", request.getBedId()));
        }

        String bookingNumber = "BK-" + DateTimeFormatter.ofPattern("yyyyMMdd").format(LocalDateTime.now())
                + "-" + UUID.randomUUID().toString().substring(0, 6).toUpperCase();

        Booking booking = Booking.builder()
                .bookingNumber(bookingNumber)
                .tenant(tenant)
                .room(room)
                .bed(bed)
                .property(property)
                .checkInDate(request.getCheckInDate())
                .checkOutDate(request.getCheckOutDate())
                .monthlyRent(room.getMonthlyRent())
                .securityDeposit(request.getSecurityDeposit() != null ? request.getSecurityDeposit() : room.getSecurityDeposit())
                .advanceAmount(request.getAdvanceAmount())
                .status(BookingStatus.PENDING)
                .purpose(request.getPurpose())
                .specialRequests(request.getSpecialRequests())
                .build();

        Booking saved = bookingRepository.save(booking);

        // Note: Room is kept VACANT until booking is approved to allow multiple requests if desired.
        // Or marked as processing if required by logic. We stick to checking overlaps dynamically.

        // Send booking confirmation notification
        notificationService.sendBookingConfirmation(saved);

        return toResponse(saved);
    }

    @Transactional
    public BookingResponse checkIn(Long bookingId) {
        Booking booking = findById(bookingId);
        if (booking.getStatus() != BookingStatus.RESERVED && booking.getStatus() != BookingStatus.APPROVED) {
            throw new BadRequestException("Only RESERVED or APPROVED bookings can be checked in");
        }
        booking.setStatus(BookingStatus.OCCUPIED);
        booking.setActualCheckIn(LocalDateTime.now());

        Room room = booking.getRoom();
        room.setStatus(RoomStatus.OCCUPIED);
        roomRepository.save(room);

        return toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse checkOut(Long bookingId) {
        Booking booking = findById(bookingId);
        if (booking.getStatus() != BookingStatus.OCCUPIED) {
            throw new BadRequestException("Only OCCUPIED bookings can be checked out");
        }
        booking.setStatus(BookingStatus.CHECKED_OUT);
        booking.setActualCheckOut(LocalDateTime.now());

        Room room = booking.getRoom();
        room.setStatus(RoomStatus.VACANT);
        roomRepository.save(room);

        return toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse cancelBooking(Long bookingId) {
        Booking booking = findById(bookingId);
        if (booking.getStatus() == BookingStatus.CHECKED_OUT) {
            throw new BadRequestException("Cannot cancel a checked-out booking");
        }
        booking.setStatus(BookingStatus.CANCELLED);
        Room room = booking.getRoom();
        if (room.getStatus() != RoomStatus.VACANT) {
            room.setStatus(RoomStatus.VACANT);
            roomRepository.save(room);
        }
        return toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse approveBooking(Long bookingId, String userEmail, String remarks) {
        Booking booking = findById(bookingId);
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Only PENDING bookings can be approved.");
        }

        User admin = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        booking.setStatus(BookingStatus.APPROVED);
        booking.setApprovedBy(admin);
        booking.setApprovedAt(LocalDateTime.now());
        booking.setRemarks(remarks);

        Room room = booking.getRoom();
        room.setStatus(RoomStatus.RESERVED);
        roomRepository.save(room);

        return toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse rejectBooking(Long bookingId, String userEmail, String remarks) {
        Booking booking = findById(bookingId);
        if (booking.getStatus() != BookingStatus.PENDING) {
            throw new BadRequestException("Only PENDING bookings can be rejected.");
        }

        User admin = userRepository.findByEmail(userEmail)
                .orElseThrow(() -> new ResourceNotFoundException("User", "email", userEmail));

        booking.setStatus(BookingStatus.REJECTED);
        booking.setApprovedBy(admin);
        booking.setApprovedAt(LocalDateTime.now());
        booking.setRemarks(remarks);

        return toResponse(bookingRepository.save(booking));
    }

    private Booking findById(Long id) {
        return bookingRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Booking", "id", id));
    }

    public BookingResponse toResponse(Booking b) {
        return BookingResponse.builder()
                .id(b.getId())
                .bookingNumber(b.getBookingNumber())
                .tenantId(b.getTenant().getId())
                .tenantName(b.getTenant().getName())
                .tenantEmail(b.getTenant().getEmail())
                .tenantPhone(b.getTenant().getPhone())
                .roomId(b.getRoom().getId())
                .roomNumber(b.getRoom().getRoomNumber())
                .bedId(b.getBed() != null ? b.getBed().getId() : null)
                .propertyId(b.getProperty().getId())
                .propertyName(b.getProperty().getName())
                .checkInDate(b.getCheckInDate())
                .checkOutDate(b.getCheckOutDate())
                .actualCheckIn(b.getActualCheckIn())
                .actualCheckOut(b.getActualCheckOut())
                .monthlyRent(b.getMonthlyRent())
                .securityDeposit(b.getSecurityDeposit())
                .advanceAmount(b.getAdvanceAmount())
                .status(b.getStatus())
                .purpose(b.getPurpose())
                .approvedById(b.getApprovedBy() != null ? b.getApprovedBy().getId() : null)
                .approvedByName(b.getApprovedBy() != null ? b.getApprovedBy().getName() : null)
                .approvedAt(b.getApprovedAt())
                .remarks(b.getRemarks())
                .createdAt(b.getCreatedAt())
                .build();
    }
}
