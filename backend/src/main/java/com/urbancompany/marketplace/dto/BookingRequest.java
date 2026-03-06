package com.urbancompany.marketplace.dto;

import jakarta.validation.constraints.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.UUID;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class BookingRequest {

    @NotNull(message = "Service ID is required")
    private UUID serviceId;

    // Optional: if provided, uses existing provider slot; if null, schedules from date+time below
    private UUID availabilitySlotId;

    @NotNull(message = "Scheduled date is required")
    private LocalDate scheduledDate;

    @NotNull(message = "Scheduled time is required")
    private LocalTime scheduledTime;

    @NotBlank(message = "Service address is required")
    private String serviceAddressLine;

    @NotBlank(message = "City is required")
    private String serviceCity;

    private String customerNotes;
}
