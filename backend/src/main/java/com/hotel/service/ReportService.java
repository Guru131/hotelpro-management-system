package com.hotel.service;

import com.hotel.dto.response.DashboardResponse;
import com.hotel.enums.BookingStatus;
import com.hotel.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.Year;
import java.util.*;

@Service
@RequiredArgsConstructor
public class ReportService {

    private final PropertyRepository propertyRepository;
    private final RoomRepository roomRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;
    private final ExpenseRepository expenseRepository;
    private final UserRepository userRepository;

    public DashboardResponse getDashboard() {
        long totalProperties = propertyRepository.countActive();
        long totalRooms = roomRepository.countActiveRooms();
        long vacantRooms = roomRepository.countVacantRooms();
        long occupiedRooms = roomRepository.countOccupiedRooms();
        double occupancyRate = totalRooms > 0 ? (double) occupiedRooms / totalRooms * 100 : 0;

        long totalUsers = userRepository.count();
        long totalTenants = userRepository.findAllTenants().size();
        long activeBookings = bookingRepository.countByStatus(BookingStatus.OCCUPIED);

        BigDecimal totalRevenue = Optional.ofNullable(paymentRepository.getTotalRevenue()).orElse(BigDecimal.ZERO);
        BigDecimal pendingAmount = Optional.ofNullable(paymentRepository.getTotalPendingAmount()).orElse(BigDecimal.ZERO);

        // Compute total expenses across all properties - sum from list
        BigDecimal totalExpenses = expenseRepository.findAll().stream()
                .map(e -> e.getAmount())
                .reduce(BigDecimal.ZERO, BigDecimal::add);
        BigDecimal netProfit = totalRevenue.subtract(totalExpenses);

        int currentYear = Year.now().getValue();

        // Monthly revenue
        List<Map<String, Object>> monthlyRevenue = new ArrayList<>();
        for (Object[] row : paymentRepository.getMonthlyRevenue(currentYear)) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("month", row[0]);
            item.put("revenue", row[1]);
            monthlyRevenue.add(item);
        }

        // Monthly bookings
        List<Map<String, Object>> monthlyBookings = new ArrayList<>();
        for (Object[] row : bookingRepository.getMonthlyBookingCounts(currentYear)) {
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("month", row[0]);
            item.put("count", row[1]);
            monthlyBookings.add(item);
        }

        // Room status chart
        List<Map<String, Object>> roomStatusData = List.of(
                Map.of("status", "Vacant", "count", vacantRooms),
                Map.of("status", "Occupied", "count", occupiedRooms),
                Map.of("status", "Reserved", "count", totalRooms - vacantRooms - occupiedRooms)
        );

        return DashboardResponse.builder()
                .totalProperties(totalProperties)
                .totalRooms(totalRooms)
                .vacantRooms(vacantRooms)
                .occupiedRooms(occupiedRooms)
                .occupancyRate(Math.round(occupancyRate * 10.0) / 10.0)
                .totalUsers(totalUsers)
                .totalTenants(totalTenants)
                .activeBookings(activeBookings)
                .totalRevenue(totalRevenue)
                .pendingAmount(pendingAmount)
                .totalExpenses(totalExpenses)
                .netProfit(netProfit)
                .monthlyRevenue(monthlyRevenue)
                .monthlyBookings(monthlyBookings)
                .roomStatusData(roomStatusData)
                .build();
    }
}
