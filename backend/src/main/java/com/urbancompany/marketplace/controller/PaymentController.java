package com.urbancompany.marketplace.controller;

import com.urbancompany.marketplace.dto.RazorpayOrderResponse;
import com.urbancompany.marketplace.dto.PaymentVerifyRequest;
import com.urbancompany.marketplace.security.CustomUserDetails;
import com.urbancompany.marketplace.service.PaymentService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/payments")
@RequiredArgsConstructor
@Tag(name = "Payments", description = "Razorpay payment flow")
public class PaymentController {

    private final PaymentService paymentService;

    @PostMapping("/order/{bookingId}")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Create Razorpay order for a booking")
    public ResponseEntity<RazorpayOrderResponse> createOrder(
            @PathVariable UUID bookingId,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        return ResponseEntity.ok(paymentService.createOrder(bookingId));
    }

    @PostMapping("/verify")
    @PreAuthorize("hasRole('CUSTOMER')")
    @Operation(summary = "Verify and capture Razorpay payment")
    public ResponseEntity<Void> verifyPayment(
            @Valid @RequestBody PaymentVerifyRequest request,
            @AuthenticationPrincipal CustomUserDetails userDetails) {
        paymentService.verifyAndCapture(request);
        return ResponseEntity.ok().build();
    }

    @PostMapping("/refund/{bookingId}")
    @PreAuthorize("hasRole('ADMIN')")
    @Operation(summary = "Refund payment for a booking (Admin only)")
    public ResponseEntity<Void> refundPayment(@PathVariable UUID bookingId) {
        paymentService.refundPayment(bookingId);
        return ResponseEntity.ok().build();
    }
}
