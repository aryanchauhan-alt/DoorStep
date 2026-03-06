package com.urbancompany.marketplace.dto;

import lombok.*;
import java.math.BigDecimal;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class RazorpayOrderResponse {
    private String razorpayOrderId;
    private BigDecimal amount;        // in INR
    private long amountInPaise;       // Razorpay works in paise
    private String currency;
    private String bookingId;
    private String razorpayKeyId;     // sent to frontend to init Razorpay checkout
}
