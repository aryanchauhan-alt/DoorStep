package com.urbancompany.marketplace.service;

import com.urbancompany.marketplace.dto.AdminStatsResponse;
import com.urbancompany.marketplace.dto.ProviderProfileResponse;
import com.urbancompany.marketplace.dto.UserProfileResponse;
import com.urbancompany.marketplace.entity.Booking.BookingStatus;
import com.urbancompany.marketplace.entity.Payment.PaymentStatus;
import com.urbancompany.marketplace.entity.Provider;
import com.urbancompany.marketplace.entity.Provider.KycStatus;
import com.urbancompany.marketplace.entity.User;
import com.urbancompany.marketplace.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AdminService {

    private final UserRepository userRepository;
    private final ProviderRepository providerRepository;
    private final BookingRepository bookingRepository;
    private final PaymentRepository paymentRepository;

    public AdminStatsResponse getStats() {
        long totalUsers = userRepository.count();
        long totalProviders = userRepository.countByRole(User.Role.PROVIDER);
        long totalCustomers = userRepository.countByRole(User.Role.CUSTOMER);
        long pendingKyc = providerRepository.countByKycStatus(KycStatus.PENDING);
        long totalBookings = bookingRepository.count();
        long bookingsLast30 = bookingRepository.countBookingsSince(LocalDateTime.now().minusDays(30));
        long activeBookings = bookingRepository.countByStatus(BookingStatus.IN_PROGRESS)
                + bookingRepository.countByStatus(BookingStatus.CONFIRMED);

        BigDecimal totalRevenue = paymentRepository.sumTotalCommission();
        BigDecimal revenueLast30 = paymentRepository.sumRevenueSince(LocalDateTime.now().minusDays(30));
        BigDecimal totalCommission = paymentRepository.sumTotalCommission();
        long successPay = paymentRepository.countByStatus(PaymentStatus.SUCCESS);
        long failedPay = paymentRepository.countByStatus(PaymentStatus.FAILED);

        return AdminStatsResponse.builder()
                .totalUsers(totalUsers)
                .totalProviders(totalProviders)
                .totalCustomers(totalCustomers)
                .pendingKycCount(pendingKyc)
                .totalBookings(totalBookings)
                .bookingsLast30Days(bookingsLast30)
                .activeBookings(activeBookings)
                .totalRevenue(totalRevenue != null ? totalRevenue : BigDecimal.ZERO)
                .revenueLast30Days(revenueLast30 != null ? revenueLast30 : BigDecimal.ZERO)
                .totalCommission(totalCommission != null ? totalCommission : BigDecimal.ZERO)
                .successfulPayments(successPay)
                .failedPayments(failedPay)
                .generatedAt(LocalDateTime.now())
                .build();
    }

    public Page<ProviderProfileResponse> getPendingKycProviders(int page, int size) {
        return providerRepository.findByKycStatus(KycStatus.PENDING, PageRequest.of(page, size))
                .map(this::toProviderProfile);
    }

    @Transactional
    public ProviderProfileResponse approveKyc(UUID providerId) {
        Provider provider = providerRepository.findById(providerId)
                .orElseThrow(() -> new IllegalStateException("Provider not found"));
        provider.setKycStatus(KycStatus.APPROVED);
        provider.setActive(true);
        return toProviderProfile(providerRepository.save(provider));
    }

    @Transactional
    public ProviderProfileResponse rejectKyc(UUID providerId, String reason) {
        Provider provider = providerRepository.findById(providerId)
                .orElseThrow(() -> new IllegalStateException("Provider not found"));
        provider.setKycStatus(KycStatus.REJECTED);
        provider.setActive(false);
        return toProviderProfile(providerRepository.save(provider));
    }

    @Transactional
    public UserProfileResponse toggleUserActive(UUID userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("User not found"));
        user.setActive(!user.isActive());
        return toUserProfile(userRepository.save(user));
    }

    public Page<UserProfileResponse> getAllUsers(int page, int size) {
        return userRepository.findAll(PageRequest.of(page, size))
                .map(this::toUserProfile);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private ProviderProfileResponse toProviderProfile(Provider p) {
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
                .aiRankingScore(p.getAiRankingScore())
                .build();
    }

    private UserProfileResponse toUserProfile(User u) {
        return UserProfileResponse.builder()
                .id(u.getId())
                .email(u.getEmail())
                .firstName(u.getFirstName())
                .lastName(u.getLastName())
                .phone(u.getPhone())
                .role(u.getRole().name())
                .isVerified(u.isVerified())
                .isActive(u.isActive())
                .createdAt(u.getCreatedAt())
                .build();
    }
}
