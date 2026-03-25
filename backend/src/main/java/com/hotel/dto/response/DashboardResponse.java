package com.hotel.dto.response;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DashboardResponse {
    // Occupancy
    private long totalProperties;
    private long totalRooms;
    private long vacantRooms;
    private long occupiedRooms;
    private double occupancyRate;

    // Users
    private long totalUsers;
    private long totalTenants;
    private long activeBookings;

    // Finance
    private BigDecimal totalRevenue;
    private BigDecimal pendingAmount;
    private BigDecimal totalExpenses;
    private BigDecimal netProfit;

    // Charts data
    private List<Map<String, Object>> monthlyRevenue;     // [{month, revenue}]
    private List<Map<String, Object>> monthlyBookings;    // [{month, count}]
    private List<Map<String, Object>> roomStatusData;     // [{status, count}]
    private List<Map<String, Object>> expenseByCategory;  // [{category, amount}]
}
