package com.urbancompany.marketplace.repository;

import com.urbancompany.marketplace.entity.Payment;
import com.urbancompany.marketplace.entity.Payment.PaymentStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PaymentRepository extends JpaRepository<Payment, UUID> {

    Optional<Payment> findByBookingId(UUID bookingId);

    Optional<Payment> findByRazorpayOrderId(String razorpayOrderId);

    @Query("SELECT COALESCE(SUM(p.commissionAmount), 0) FROM Payment p WHERE p.status = 'SUCCESS'")
    BigDecimal sumTotalCommission();

    @Query("SELECT COALESCE(SUM(p.amount), 0) FROM Payment p WHERE p.status = 'SUCCESS' AND p.transactedAt >= :since")
    BigDecimal sumRevenueSince(@Param("since") LocalDateTime since);

    long countByStatus(PaymentStatus status);
}
