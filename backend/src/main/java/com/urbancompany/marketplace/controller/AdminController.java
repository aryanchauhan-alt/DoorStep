package com.urbancompany.marketplace.controller;

import com.urbancompany.marketplace.dto.AdminStatsResponse;
import com.urbancompany.marketplace.dto.ProviderProfileResponse;
import com.urbancompany.marketplace.dto.UserProfileResponse;
import com.urbancompany.marketplace.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/admin")
@RequiredArgsConstructor
@PreAuthorize("hasRole('ADMIN')")
@Tag(name = "Admin", description = "Admin-only management endpoints")
public class AdminController {

    private final AdminService adminService;

    @GetMapping("/stats")
    @Operation(summary = "Get platform statistics")
    public ResponseEntity<AdminStatsResponse> getStats() {
        return ResponseEntity.ok(adminService.getStats());
    }

    @GetMapping("/kyc/pending")
    @Operation(summary = "List providers pending KYC approval")
    public ResponseEntity<Page<ProviderProfileResponse>> getPendingKyc(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminService.getPendingKycProviders(page, size));
    }

    @PostMapping("/kyc/{providerId}/approve")
    @Operation(summary = "Approve provider KYC")
    public ResponseEntity<ProviderProfileResponse> approveKyc(@PathVariable UUID providerId) {
        return ResponseEntity.ok(adminService.approveKyc(providerId));
    }

    @PostMapping("/kyc/{providerId}/reject")
    @Operation(summary = "Reject provider KYC")
    public ResponseEntity<ProviderProfileResponse> rejectKyc(
            @PathVariable UUID providerId,
            @RequestBody Map<String, String> body) {
        return ResponseEntity.ok(adminService.rejectKyc(providerId, body.getOrDefault("reason", "")));
    }

    @GetMapping("/users")
    @Operation(summary = "List all users")
    public ResponseEntity<Page<UserProfileResponse>> getAllUsers(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        return ResponseEntity.ok(adminService.getAllUsers(page, size));
    }

    @PostMapping("/users/{userId}/toggle-active")
    @Operation(summary = "Suspend or reinstate a user")
    public ResponseEntity<UserProfileResponse> toggleUser(@PathVariable UUID userId) {
        return ResponseEntity.ok(adminService.toggleUserActive(userId));
    }
}
