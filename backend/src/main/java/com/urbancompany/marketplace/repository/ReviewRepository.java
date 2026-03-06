package com.urbancompany.marketplace.repository;

import com.urbancompany.marketplace.entity.Provider;
import com.urbancompany.marketplace.entity.Review;
import com.urbancompany.marketplace.entity.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface ReviewRepository extends JpaRepository<Review, UUID> {

    Page<Review> findByProviderOrderByCreatedAtDesc(Provider provider, Pageable pageable);

    Page<Review> findByProvider_IdOrderByCreatedAtDesc(UUID providerId, Pageable pageable);

    Page<Review> findByCustomerOrderByCreatedAtDesc(User customer, Pageable pageable);

    boolean existsByBookingId(UUID bookingId);

    Optional<Review> findByBookingId(UUID bookingId);

    @Query("SELECT AVG(r.rating) FROM Review r WHERE r.provider.id = :providerId")
    Optional<Double> findAverageRatingByProviderId(@Param("providerId") UUID providerId);

    @Query("SELECT COUNT(r) FROM Review r WHERE r.provider.id = :providerId")
    long countByProviderId(@Param("providerId") UUID providerId);
}
