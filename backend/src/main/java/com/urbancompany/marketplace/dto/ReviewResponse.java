package com.urbancompany.marketplace.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class ReviewResponse {
    private UUID id;
    private UUID bookingId;
    private UUID customerId;
    private String customerName;
    private UUID providerId;
    private String providerName;
    private Integer rating;
    private String comment;
    private LocalDateTime createdAt;
}
