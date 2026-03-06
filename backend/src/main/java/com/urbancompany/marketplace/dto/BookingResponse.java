package com.urbancompany.marketplace.dto;

import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class BookingResponse {
    private UUID id;
    private String status;
    private LocalDateTime scheduledStart;
    private LocalDateTime scheduledEnd;
    private BigDecimal initialPrice;
    private BigDecimal finalPrice;
    private String serviceAddressLine;
    private String serviceCity;
    private String customerNotes;

    // Service details
    private UUID serviceId;
    private String serviceTitle;

    // Provider details
    private UUID providerId;
    private String providerName;
    private String providerPhone;

    // Customer details (for provider view)
    private UUID customerId;
    private String customerName;

    private LocalDateTime createdAt;
}
