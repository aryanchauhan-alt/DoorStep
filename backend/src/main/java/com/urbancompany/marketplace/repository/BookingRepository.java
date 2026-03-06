package com.urbancompany.marketplace.repository;

import com.urbancompany.marketplace.entity.Booking;
import com.urbancompany.marketplace.entity.Booking.BookingStatus;
import com.urbancompany.marketplace.entity.Provider;
import com.urbancompany.marketplace.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface BookingRepository extends JpaRepository<Booking, UUID> {

    Page<Booking> findByCustomerOrderByCreatedAtDesc(User customer, Pageable pageable);

    Page<Booking> findByProviderOrderByCreatedAtDesc(Provider provider, Pageable pageable);

    List<Booking> findByProviderAndStatusIn(Provider provider, List<BookingStatus> statuses);

    @Query("SELECT b FROM Booking b WHERE b.provider.id = :providerId " +
           "AND b.status NOT IN ('CANCELLED', 'COMPLETED') " +
           "AND ((b.scheduledStart <= :end AND b.scheduledEnd >= :start))")
    List<Booking> findConflictingBookings(
            @Param("providerId") UUID providerId,
            @Param("start") LocalDateTime start,
            @Param("end") LocalDateTime end);

    long countByProvider(Provider provider);

    long countByProviderAndStatus(Provider provider, BookingStatus status);

    // Admin stats
    long countByStatus(BookingStatus status);

    @Query("SELECT COUNT(b) FROM Booking b WHERE b.createdAt >= :since")
    long countBookingsSince(@Param("since") LocalDateTime since);
}
