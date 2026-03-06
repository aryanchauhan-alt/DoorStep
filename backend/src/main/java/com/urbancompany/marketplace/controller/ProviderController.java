package com.urbancompany.marketplace.controller;

import com.urbancompany.marketplace.dto.AvailabilitySlotRequest;
import com.urbancompany.marketplace.dto.AvailabilitySlotResponse;
import com.urbancompany.marketplace.dto.ProviderProfileResponse;
import com.urbancompany.marketplace.security.CustomUserDetails;
import com.urbancompany.marketplace.service.ProviderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/providers")
@RequiredArgsConstructor
@Tag(name = "Providers", description = "Provider profiles and availability")
public class ProviderController {

    private final ProviderService providerService;

    @GetMapping("/me")
    @PreAuthorize("hasRole('PROVIDER')")
    @Operation(summary = "Get my provider profile")
    public ResponseEntity<ProviderProfileResponse> getMyProfile(
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(providerService.getMyProfile(userDetails.getUser()));
    }

    @GetMapping("/{providerId}")
    @Operation(summary = "Get a provider's public profile")
    public ResponseEntity<ProviderProfileResponse> getProfile(@PathVariable UUID providerId) {
        return ResponseEntity.ok(providerService.getPublicProfile(providerId));
    }

    @GetMapping("/search")
    @Operation(summary = "Search active approved providers by city")
    public ResponseEntity<org.springframework.data.domain.Page<ProviderProfileResponse>> search(
            @RequestParam(required = false) String city,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(providerService.searchProviders(city, page, size));
    }

    @PostMapping("/me/availability")
    @PreAuthorize("hasRole('PROVIDER')")
    @Operation(summary = "Add an availability slot")
    public ResponseEntity<AvailabilitySlotResponse> addSlot(
            @Valid @RequestBody AvailabilitySlotRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(providerService.addSlot(userDetails.getUser(), request));
    }

    @GetMapping("/{providerId}/availability")
    @Operation(summary = "Get available slots for a provider")
    public ResponseEntity<List<AvailabilitySlotResponse>> getSlots(
            @PathVariable UUID providerId,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime from,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE_TIME) LocalDateTime to) {
        return ResponseEntity.ok(providerService.getAvailableSlots(providerId, from, to));
    }
}
