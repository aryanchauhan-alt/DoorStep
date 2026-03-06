package com.urbancompany.marketplace.dto;

import lombok.*;
import java.math.BigDecimal;
import java.util.UUID;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class ProviderProfileResponse {
    private UUID id;
    private UUID userId;
    private String firstName;
    private String lastName;
    private String email;
    private String phone;
    private String businessName;
    private String bio;
    private String city;
    private String state;
    private String addressLine;
    private Double latitude;
    private Double longitude;
    private String kycStatus;
    private boolean isActive;
    private BigDecimal averageRating;
    private long totalReviews;
    private long totalBookings;
    private long completedBookings;
    private BigDecimal aiRankingScore;
}
