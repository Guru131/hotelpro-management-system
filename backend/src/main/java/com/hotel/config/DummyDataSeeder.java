package com.hotel.config;

import com.hotel.entity.*;
import com.hotel.enums.BookingStatus;
import com.hotel.enums.PaymentStatus;
import com.hotel.enums.PaymentType;
import com.hotel.enums.RoleType;
import com.hotel.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
@Slf4j
public class DummyDataSeeder implements CommandLineRunner {

    private final UserRepository userRepository;
    private final RoleRepository roleRepository;
    private final PropertyRepository propertyRepository;
    private final FloorRepository floorRepository;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ReviewRepository reviewRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) throws Exception {
        if (userRepository.count() >= 5) {
            log.info("Database already seeded with dummy data.");
            return;
        }

        log.info("Starting to seed dummy data...");
        Random random = new Random();

        // 1. Roles
        Role adminRole = roleRepository.findByName(RoleType.ADMIN).orElseThrow();
        Role managerRole = roleRepository.findByName(RoleType.MANAGER).orElseThrow();
        Role receptionistRole = roleRepository.findByName(RoleType.RECEPTIONIST).orElseThrow();
        Role tenantRole = roleRepository.findByName(RoleType.TENANT).orElseThrow();

        // 2. Main Staff Users
        User admin = createUser("Admin", "admin@hotelpro.com", "1234567890", adminRole);
        User manager = createUser("Manager One", "manager@hotelpro.com", "9876543210", managerRole);
        User receptionist = createUser("Receptionist One", "receptionist@hotelpro.com", "8765432109", receptionistRole);

        // 3. Tenants (15 users)
        List<User> tenants = new ArrayList<>();
        for (int i = 1; i <= 15; i++) {
            tenants.add(createUser("Tenant " + i, "tenant" + i + "@hotelpro.com", "888000" + String.format("%04d", i), tenantRole));
        }

        // 4. Properties (2 properties)
        Property prop1 = createProperty("Skyline PG", "Downtown Avenue, Block A", "Premium Living", admin, 10);
        Property prop2 = createProperty("Oceanview Hostel", "Beach Road, Block B", "Affordable and cozy", admin, 15);

        // 5. Floors & Rooms (20-30 rooms)
        List<Room> allRooms = new ArrayList<>();
        for (Property prop : List.of(prop1, prop2)) {
            for (int f = 1; f <= 3; f++) {
                Floor floor = floorRepository.save(Floor.builder()
                        .property(prop)
                        .floorNumber(f)
                        .build());

                // 8 Rooms per floor
                for (int r = 1; r <= 8; r++) {
                    int roomNum = (f * 100) + r;
                    boolean isAC = random.nextBoolean();
                    String roomType = r % 3 == 0 ? "TRIPLE" : r % 2 == 0 ? "DOUBLE" : "SINGLE";
                    double rent = roomType.equals("SINGLE") ? 10000 : roomType.equals("DOUBLE") ? 7500 : 5000;
                    if (isAC) rent += 2500;

                    Room room = Room.builder()
                            .property(prop)
                            .floor(floor)
                            .roomNumber(String.valueOf(roomNum))
                            .roomType(com.hotel.enums.RoomType.valueOf(roomType))
                            .acType(com.hotel.enums.AcType.valueOf(isAC ? "AC" : "NON_AC"))
                            .capacity(roomType.equals("SINGLE") ? 1 : roomType.equals("DOUBLE") ? 2 : 3)
                            .monthlyRent(new java.math.BigDecimal(rent))
                            .securityDeposit(new java.math.BigDecimal(rent * 2))
                            .status(com.hotel.enums.RoomStatus.valueOf(random.nextDouble() > 0.7 ? "OCCUPIED" : "VACANT"))
                            .isActive(true)
                            .photoUrl(isAC ? "https://images.unsplash.com/photo-1522771731478-44fb8ea56d36?q=80&w=600&auto=format&fit=crop" : "https://images.unsplash.com/photo-1555854877-bab0e564b8d5?q=80&w=600&auto=format&fit=crop")
                            .build();

                    allRooms.add(roomRepository.save(room));
                }
            }
        }

        // 6. Bookings & Payments
        List<Room> occupiedRooms = allRooms.stream().filter(r -> r.getStatus().equals("OCCUPIED")).toList();
        for (int i = 0; i < occupiedRooms.size() && i < tenants.size(); i++) {
            Room room = occupiedRooms.get(i);
            User tenant = tenants.get(i);

            Booking booking = Booking.builder()
                    .property(room.getProperty())
                    .room(room)
                    .tenant(tenant)
                    .checkInDate(LocalDate.now().minusDays(random.nextInt(30)))
                    .checkOutDate(LocalDate.now().plusMonths(6))
                    .advanceAmount(room.getSecurityDeposit())
                    .status(BookingStatus.OCCUPIED)
                    .bookingNumber("BKG-" + System.currentTimeMillis() + "-" + i)
                    .createdAt(LocalDateTime.now())
                    .updatedAt(LocalDateTime.now())
                    .build();
            booking = bookingRepository.save(booking);

            // Payment for Advance
            Payment advance = Payment.builder()
                    .booking(booking)
                    .tenant(tenant)
                    .property(room.getProperty())
                    .amount(booking.getAdvanceAmount())
                    .paymentType(PaymentType.SECURITY_DEPOSIT)
                    .notes("Advance Payment")
                    .paidDate(LocalDate.now().minusDays(random.nextInt(30)).atStartOfDay())
                    .paymentMethod("UPI")
                    .paymentStatus(PaymentStatus.PAID)
                    .billingMonth(LocalDate.now().getYear() + "-" + String.format("%02d", LocalDate.now().getMonthValue()))
                    .paymentNumber("RCPT-" + System.currentTimeMillis())
                    .transactionId("UPI-" + System.currentTimeMillis())
                    .build();
            paymentRepository.save(advance);

            // Rent Payment
            Payment rentPayment = Payment.builder()
                    .booking(booking)
                    .tenant(tenant)
                    .property(room.getProperty())
                    .amount(room.getMonthlyRent())
                    .paymentType(PaymentType.RENT)
                    .notes("Monthly Rent")
                    .paidDate(LocalDate.now().minusDays(2).atStartOfDay())
                    .paymentMethod("CASH")
                    .paymentStatus(PaymentStatus.PAID)
                    .billingMonth(LocalDate.now().getYear() + "-" + String.format("%02d", LocalDate.now().getMonthValue()))
                    .paymentNumber("RCPT-RENT-" + System.currentTimeMillis())
                    .build();
            paymentRepository.save(rentPayment);

            // 7. Reviews
            Review review = Review.builder()
                    .room(room)
                    .tenant(tenant)
                    .booking(booking)
                    .rating(4 + random.nextInt(2)) // 4 or 5
                    .comment("Great stay, " + (room.getAcType().equals("AC") ? "nice AC cooling!" : "budget friendly!"))
                    .build();
            reviewRepository.save(review);
        }

        log.info("Dummy Data Seeding Completed! Created Users, 2 Properties, ~48 Rooms, Bookings, Payments, and Reviews.");
    }

    private User createUser(String name, String email, String phone, Role role) {
        if (userRepository.findByEmail(email).isPresent()) {
            return userRepository.findByEmail(email).get();
        }
        User user = User.builder()
                .name(name)
                .email(email)
                .phone(phone)
                .password(passwordEncoder.encode("password"))
                .isActive(true)
                .build();
        user.setRoles(new java.util.HashSet<>(List.of(role)));
        return userRepository.save(user);
    }

    private Property createProperty(String name, String address, String description, User owner, int totalRooms) {
        Property property = Property.builder()
                .name(name)
                .type("HOSTEL")
                .city("Metro City")
                .address(address)
                .description(description)
                .owner(owner)
                .isActive(true)
                .build();
        return propertyRepository.save(property);
    }
}
