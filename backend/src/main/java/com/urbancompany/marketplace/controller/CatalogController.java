package com.urbancompany.marketplace.controller;

import com.urbancompany.marketplace.dto.ServiceResponseDTO;
import com.urbancompany.marketplace.service.CatalogService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.UUID;

@RestController
@RequestMapping("/api/v1/services")
@RequiredArgsConstructor
public class CatalogController {

    private final CatalogService catalogService;

    @GetMapping("/search")
    public ResponseEntity<Page<ServiceResponseDTO>> searchServices(
            @RequestParam(required = false) UUID categoryId,
            @RequestParam(required = false) String query,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "basePrice") String sortBy // AI dynamic pricing will alter UI later
    ) {
        return ResponseEntity.ok(catalogService.searchServices(categoryId, query, page, size, sortBy));
    }
}
