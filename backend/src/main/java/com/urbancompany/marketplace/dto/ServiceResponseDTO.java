package com.urbancompany.marketplace.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ServiceResponseDTO {
    private UUID id;
    private String title;
    private String description;
    private BigDecimal basePrice;
    private Integer durationMinutes;
    private UUID providerId;
    private String providerName;
    private BigDecimal providerAiScore;
    private String categoryName;
}
