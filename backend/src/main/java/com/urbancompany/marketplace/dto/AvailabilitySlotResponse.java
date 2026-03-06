package com.urbancompany.marketplace.dto;

import lombok.*;
import java.time.LocalDateTime;
import java.util.UUID;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class AvailabilitySlotResponse {
    private UUID id;
    private LocalDateTime startTime;
    private LocalDateTime endTime;
    private boolean isBooked;
}
