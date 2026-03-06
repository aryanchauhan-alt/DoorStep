package com.urbancompany.marketplace.repository;

import com.urbancompany.marketplace.entity.Provider;
import com.urbancompany.marketplace.entity.ProviderAvailability;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Repository
public interface ProviderAvailabilityRepository extends JpaRepository<ProviderAvailability, UUID> {

    List<ProviderAvailability> findByProviderAndIsBookedFalseAndStartTimeAfter(
            Provider provider, LocalDateTime after);

    @Query("SELECT a FROM ProviderAvailability a WHERE a.provider.id = :providerId " +
           "AND a.isBooked = false " +
           "AND a.startTime >= :from AND a.startTime <= :to " +
           "ORDER BY a.startTime ASC")
    List<ProviderAvailability> findAvailableSlots(
            @Param("providerId") UUID providerId,
            @Param("from") LocalDateTime from,
            @Param("to") LocalDateTime to);
}
