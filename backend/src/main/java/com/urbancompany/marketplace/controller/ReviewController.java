package com.urbancompany.marketplace.controller;

import com.urbancompany.marketplace.dto.ReviewRequest;
import com.urbancompany.marketplace.dto.ReviewResponse;
import com.urbancompany.marketplace.security.CustomUserDetails;
import com.urbancompany.marketplace.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/reviews")
@RequiredArgsConstructor
@Tag(name = "Reviews", description = "Reviews for completed bookings")
public class ReviewController {

    private final ReviewService reviewService;

    @PostMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Submit a review for a completed booking")
    public ResponseEntity<ReviewResponse> submitReview(
            @Valid @RequestBody ReviewRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(reviewService.submitReview(userDetails.getUser(), request));
    }

    @GetMapping("/provider/{providerId}")
    @Operation(summary = "Get all reviews for a provider")
    public ResponseEntity<Page<ReviewResponse>> getProviderReviews(
            @PathVariable UUID providerId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        return ResponseEntity.ok(reviewService.getProviderReviews(providerId, page, size));
    }
}
