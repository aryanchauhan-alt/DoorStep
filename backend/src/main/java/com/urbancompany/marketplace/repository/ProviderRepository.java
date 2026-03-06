package com.urbancompany.marketplace.repository;

import com.urbancompany.marketplace.entity.Provider;
import com.urbancompany.marketplace.entity.Provider.KycStatus;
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
public interface ProviderRepository extends JpaRepository<Provider, UUID> {

    Optional<Provider> findByUser(User user);

    Optional<Provider> findByUserId(UUID userId);

    boolean existsByUserId(UUID userId);

    Page<Provider> findByKycStatus(KycStatus kycStatus, Pageable pageable);

    Page<Provider> findByIsActiveTrue(Pageable pageable);

    @Query("SELECT p FROM Provider p WHERE p.isActive = true AND p.kycStatus = 'APPROVED' " +
           "AND (:city IS NULL OR LOWER(p.city) = LOWER(:city))")
    Page<Provider> findActiveApprovedProviders(
            @Param("city") String city,
            Pageable pageable);

    long countByKycStatus(KycStatus kycStatus);
}
