package com.urbancompany.marketplace.service;

import com.urbancompany.marketplace.dto.ServiceResponseDTO;
import com.urbancompany.marketplace.entity.MarketplaceService;
import com.urbancompany.marketplace.repository.MarketplaceServiceRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CatalogService {

    private final MarketplaceServiceRepository repository;

    public Page<ServiceResponseDTO> searchServices(UUID categoryId, String query, int page, int size, String sortBy) {
        Pageable pageable = PageRequest.of(page, size, Sort.by(sortBy).descending());

        String pattern = (query != null && !query.isBlank())
                ? "%" + query.toLowerCase() + "%"
                : null;
        Page<MarketplaceService> results = repository.searchServices(categoryId, pattern, pageable);

        return results.map(service -> ServiceResponseDTO.builder()
                .id(service.getId())
                .title(service.getTitle())
                .description(service.getDescription())
                .basePrice(service.getBasePrice())
                .durationMinutes(service.getDurationMinutes())
                .providerId(service.getProvider().getId())
                .providerName(service.getProvider().getBusinessName())
                .providerAiScore(service.getProvider().getAiRankingScore())
                .categoryName(service.getCategory().getName())
                .build());
    }
}
