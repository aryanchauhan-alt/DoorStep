package com.urbancompany.marketplace.repository;

import com.urbancompany.marketplace.entity.MarketplaceService;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.UUID;

@Repository
public interface MarketplaceServiceRepository extends JpaRepository<MarketplaceService, UUID> {

    @Query("SELECT s FROM MarketplaceService s WHERE s.isActive = true AND " +
            "(:categoryId IS NULL OR s.category.id = :categoryId) AND " +
            "(:query IS NULL OR LOWER(s.title) LIKE LOWER(CONCAT('%', :query, '%')))")
    Page<MarketplaceService> searchServices(
            @Param("categoryId") UUID categoryId,
            @Param("query") String query,
            Pageable pageable);
}
