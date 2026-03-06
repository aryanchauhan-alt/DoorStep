package com.urbancompany.marketplace.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class AdminStatsResponse {
    private long totalUsers;
    private long totalProviders;
    private long totalCustomers;
    private long pendingKycCount;
    private long totalBookings;
    private long bookingsLast30Days;
    private long activeBookings;
    private BigDecimal totalRevenue;
    private BigDecimal revenueLast30Days;
    private BigDecimal totalCommission;
    private long successfulPayments;
    private long failedPayments;
    private LocalDateTime generatedAt;
}
