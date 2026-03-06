package com.urbancompany.marketplace.service;

import com.urbancompany.marketplace.dto.AvailabilitySlotRequest;
import com.urbancompany.marketplace.dto.AvailabilitySlotResponse;
import com.urbancompany.marketplace.dto.ProviderProfileResponse;
import com.urbancompany.marketplace.entity.Provider;
import com.urbancompany.marketplace.entity.ProviderAvailability;
import com.urbancompany.marketplace.entity.User;
import com.urbancompany.marketplace.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProviderService {

    private final ProviderRepository providerRepository;
    private final ProviderAvailabilityRepository availabilityRepository;
    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;

    public ProviderProfileResponse getMyProfile(User user) {
        Provider provider = providerRepository.findByUser(user)
                .orElseThrow(() -> new IllegalStateException("Provider profile not found"));
        return toProfile(provider);
    }

    public ProviderProfileResponse getPublicProfile(UUID providerId) {
        Provider provider = providerRepository.findById(providerId)
                .orElseThrow(() -> new IllegalStateException("Provider not found"));
        return toProfile(provider);
    }

    public Page<ProviderProfileResponse> searchProviders(String city, int page, int size) {
        return providerRepository.findActiveApprovedProviders(city, PageRequest.of(page, size))
                .map(this::toProfile);
    }

    @Transactional
    public AvailabilitySlotResponse addSlot(User providerUser, AvailabilitySlotRequest request) {
        Provider provider = providerRepository.findByUser(providerUser)
                .orElseThrow(() -> new IllegalStateException("Provider profile not found"));

        if (!request.getStartTime().isBefore(request.getEndTime())) {
            throw new IllegalStateException("Start time must be before end time");
        }

        ProviderAvailability slot = ProviderAvailability.builder()
                .provider(provider)
                .startTime(request.getStartTime())
                .endTime(request.getEndTime())
                .isBooked(false)
                .build();

        ProviderAvailability saved = availabilityRepository.save(slot);
        return AvailabilitySlotResponse.builder()
                .id(saved.getId())
                .startTime(saved.getStartTime())
                .endTime(saved.getEndTime())
                .isBooked(saved.isBooked())
                .build();
    }

    public List<AvailabilitySlotResponse> getAvailableSlots(UUID providerId, LocalDateTime from, LocalDateTime to) {
        return availabilityRepository.findAvailableSlots(providerId, from, to)
                .stream()
                .map(s -> AvailabilitySlotResponse.builder()
                        .id(s.getId())
                        .startTime(s.getStartTime())
                        .endTime(s.getEndTime())
                        .isBooked(s.isBooked())
                        .build())
                .collect(Collectors.toList());
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private ProviderProfileResponse toProfile(Provider p) {
        Double avgRating = reviewRepository.findAverageRatingByProviderId(p.getId()).orElse(0.0);
        long reviewCount = reviewRepository.countByProviderId(p.getId());
        long totalBookings = bookingRepository.countByProvider(p);
        long completedBookings = bookingRepository.countByProviderAndStatus(
                p, com.urbancompany.marketplace.entity.Booking.BookingStatus.COMPLETED);

        return ProviderProfileResponse.builder()
                .id(p.getId())
                .userId(p.getUser().getId())
                .firstName(p.getUser().getFirstName())
                .lastName(p.getUser().getLastName())
                .email(p.getUser().getEmail())
                .phone(p.getUser().getPhone())
                .businessName(p.getBusinessName())
                .bio(p.getBio())
                .city(p.getCity())
                .state(p.getState())
                .addressLine(p.getAddressLine())
                .latitude(p.getLatitude())
                .longitude(p.getLongitude())
                .kycStatus(p.getKycStatus() != null ? p.getKycStatus().name() : null)
                .isActive(p.isActive())
                .averageRating(BigDecimal.valueOf(avgRating).setScale(2, java.math.RoundingMode.HALF_UP))
                .totalReviews(reviewCount)
                .totalBookings(totalBookings)
                .completedBookings(completedBookings)
                .aiRankingScore(p.getAiRankingScore())
                .build();
    }
}
