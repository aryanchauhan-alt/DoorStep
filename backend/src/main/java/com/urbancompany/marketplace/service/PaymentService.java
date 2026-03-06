package com.urbancompany.marketplace.service;

import com.razorpay.Order;
import com.razorpay.RazorpayClient;
import com.razorpay.RazorpayException;
import com.urbancompany.marketplace.dto.PaymentVerifyRequest;
import com.urbancompany.marketplace.dto.RazorpayOrderResponse;
import com.urbancompany.marketplace.entity.Booking;
import com.urbancompany.marketplace.entity.Payment;
import com.urbancompany.marketplace.entity.Payment.PaymentStatus;
import com.urbancompany.marketplace.repository.BookingRepository;
import com.urbancompany.marketplace.repository.PaymentRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.json.JSONObject;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.nio.charset.StandardCharsets;
import java.util.Formatter;
import java.util.UUID;

@Slf4j
@Service
@RequiredArgsConstructor
public class PaymentService {

    @Value("${razorpay.key-id:rzp_test_placeholder}")
    private String razorpayKeyId;

    @Value("${razorpay.key-secret:placeholder_secret}")
    private String razorpayKeySecret;

    @Value("${razorpay.commission-percent:15}")
    private double commissionPercent;

    private final PaymentRepository paymentRepository;
    private final BookingRepository bookingRepository;

    /** Called from PaymentController: creates a Razorpay Order and a pending Payment row */
    @Transactional
    public RazorpayOrderResponse createOrder(UUID bookingId) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalStateException("Booking not found"));

        if (paymentRepository.findByBookingId(bookingId).isPresent()) {
            throw new IllegalStateException("Payment already initiated for this booking");
        }

        BigDecimal amount = booking.getInitialPrice();
        long amountInPaise = amount.multiply(BigDecimal.valueOf(100)).longValue();

        String razorpayOrderId;
        try {
            RazorpayClient client = new RazorpayClient(razorpayKeyId, razorpayKeySecret);
            JSONObject orderRequest = new JSONObject();
            orderRequest.put("amount", amountInPaise);
            orderRequest.put("currency", "INR");
            orderRequest.put("receipt", bookingId.toString());
            Order order = client.orders.create(orderRequest);
            razorpayOrderId = order.get("id");
        } catch (RazorpayException e) {
            log.error("Razorpay order creation failed for booking {}: {}", bookingId, e.getMessage());
            throw new IllegalStateException("Payment gateway error. Please try again.");
        }

        BigDecimal commission = amount
                .multiply(BigDecimal.valueOf(commissionPercent / 100))
                .setScale(2, RoundingMode.HALF_UP);

        Payment payment = Payment.builder()
                .booking(booking)
                .amount(amount)
                .commissionAmount(commission)
                .status(PaymentStatus.PENDING)
                .razorpayOrderId(razorpayOrderId)
                .gateway("RAZORPAY")
                .build();
        paymentRepository.save(payment);

        return RazorpayOrderResponse.builder()
                .razorpayOrderId(razorpayOrderId)
                .amount(amount)
                .amountInPaise(amountInPaise)
                .currency("INR")
                .bookingId(bookingId.toString())
                .razorpayKeyId(razorpayKeyId)
                .build();
    }

    /** Verifies Razorpay HMAC signature and marks payment as success */
    @Transactional
    public void verifyAndCapture(PaymentVerifyRequest request) {
        // Step 1: Verify HMAC signature
        String payload = request.getRazorpayOrderId() + "|" + request.getRazorpayPaymentId();
        String expectedSignature = hmacSha256(payload, razorpayKeySecret);

        if (!expectedSignature.equals(request.getRazorpaySignature())) {
            throw new IllegalStateException("Payment signature verification failed. Possible fraud.");
        }

        // Step 2: Update payment record
        Payment payment = paymentRepository.findByRazorpayOrderId(request.getRazorpayOrderId())
                .orElseThrow(() -> new IllegalStateException("Payment record not found"));

        payment.setStatus(PaymentStatus.SUCCESS);
        payment.setRazorpayPaymentId(request.getRazorpayPaymentId());
        payment.setRazorpaySignature(request.getRazorpaySignature());
        payment.setTransactionRef(request.getRazorpayPaymentId());
        paymentRepository.save(payment);

        log.info("Payment captured successfully: orderId={}, paymentId={}",
                request.getRazorpayOrderId(), request.getRazorpayPaymentId());
    }

    @Transactional
    public void refundPayment(UUID bookingId) {
        Payment payment = paymentRepository.findByBookingId(bookingId)
                .orElseThrow(() -> new IllegalStateException("Payment not found for booking"));

        if (payment.getStatus() != PaymentStatus.SUCCESS) {
            throw new IllegalStateException("Only successful payments can be refunded");
        }

        // In production you'd call client.payments.refund(paymentId, refundRequest)
        payment.setStatus(PaymentStatus.REFUNDED);
        paymentRepository.save(payment);
        log.info("Payment refunded for booking {}", bookingId);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private String hmacSha256(String data, String secret) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            SecretKeySpec secretKeySpec = new SecretKeySpec(secret.getBytes(StandardCharsets.UTF_8), "HmacSHA256");
            mac.init(secretKeySpec);
            byte[] hash = mac.doFinal(data.getBytes(StandardCharsets.UTF_8));
            Formatter formatter = new Formatter();
            for (byte b : hash) {
                formatter.format("%02x", b);
            }
            return formatter.toString();
        } catch (Exception e) {
            throw new RuntimeException("HMAC computation failed", e);
        }
    }
}
