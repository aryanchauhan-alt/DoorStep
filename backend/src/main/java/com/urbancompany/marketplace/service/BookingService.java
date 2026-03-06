package com.urbancompany.marketplace.service;

import com.urbancompany.marketplace.dto.BookingRequest;
import com.urbancompany.marketplace.dto.BookingResponse;
import com.urbancompany.marketplace.entity.*;
import com.urbancompany.marketplace.entity.Booking.BookingStatus;
import com.urbancompany.marketplace.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class BookingService {

    private final BookingRepository bookingRepository;
    private final MarketplaceServiceRepository serviceRepository;
    private final ProviderAvailabilityRepository availabilityRepository;
    private final ProviderRepository providerRepository;

    @Transactional
    public BookingResponse createBooking(User customer, BookingRequest request) {
        MarketplaceService svc = serviceRepository.findById(request.getServiceId())
                .orElseThrow(() -> new IllegalStateException("Service not found"));

        LocalDateTime scheduledStart;
        LocalDateTime scheduledEnd;
        ProviderAvailability slot = null;

        if (request.getAvailabilitySlotId() != null) {
            // Use the specific provider slot
            slot = availabilityRepository.findById(request.getAvailabilitySlotId())
                    .orElseThrow(() -> new IllegalStateException("Availability slot not found"));

            if (slot.isBooked()) {
                throw new IllegalStateException("This slot has already been booked");
            }

            List<Booking> conflicts = bookingRepository.findConflictingBookings(
                    svc.getProvider().getId(), slot.getStartTime(), slot.getEndTime());

            if (!conflicts.isEmpty()) {
                throw new IllegalStateException("Time conflict: provider has another booking in this slot");
            }

            slot.setBooked(true);
            availabilityRepository.save(slot);
            scheduledStart = slot.getStartTime();
            scheduledEnd = slot.getEndTime();
        } else {
            // Customer chose a date+time directly (no pre-listed slot)
            scheduledStart = LocalDateTime.of(request.getScheduledDate(), request.getScheduledTime());
            scheduledEnd = scheduledStart.plusMinutes(svc.getDurationMinutes());
        }

        Booking booking = Booking.builder()
                .customer(customer)
                .provider(svc.getProvider())
                .service(svc)
                .availabilitySlot(slot)
                .status(BookingStatus.PENDING)
                .scheduledStart(scheduledStart)
                .scheduledEnd(scheduledEnd)
                .initialPrice(svc.getBasePrice())
                .serviceAddressLine(request.getServiceAddressLine())
                .serviceCity(request.getServiceCity())
                .customerNotes(request.getCustomerNotes())
                .build();

        return toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse confirmBooking(UUID bookingId, User providerUser) {
        Booking booking = getBookingAuthorisedByProvider(bookingId, providerUser);
        assertStatus(booking, BookingStatus.PENDING);
        booking.setStatus(BookingStatus.CONFIRMED);
        return toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse startService(UUID bookingId, User providerUser) {
        Booking booking = getBookingAuthorisedByProvider(bookingId, providerUser);
        assertStatus(booking, BookingStatus.CONFIRMED);
        booking.setStatus(BookingStatus.IN_PROGRESS);
        return toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse completeService(UUID bookingId, User providerUser) {
        Booking booking = getBookingAuthorisedByProvider(bookingId, providerUser);
        assertStatus(booking, BookingStatus.IN_PROGRESS);
        booking.setStatus(BookingStatus.COMPLETED);
        booking.setFinalPrice(booking.getInitialPrice());
        return toResponse(bookingRepository.save(booking));
    }

    @Transactional
    public BookingResponse cancelBooking(UUID bookingId, User requester) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalStateException("Booking not found"));

        boolean isCustomer = booking.getCustomer().getId().equals(requester.getId());
        boolean isProvider = booking.getProvider().getUser().getId().equals(requester.getId());

        if (!isCustomer && !isProvider) {
            throw new IllegalStateException("Not authorised to cancel this booking");
        }
        if (booking.getStatus() == BookingStatus.COMPLETED) {
            throw new IllegalStateException("Cannot cancel a completed booking");
        }

        booking.setStatus(BookingStatus.CANCELLED);
        if (booking.getAvailabilitySlot() != null) {
            booking.getAvailabilitySlot().setBooked(false);
            availabilityRepository.save(booking.getAvailabilitySlot());
        }
        return toResponse(bookingRepository.save(booking));
    }

    public BookingResponse getBookingById(UUID bookingId, User requester) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalStateException("Booking not found"));
        boolean allowed = booking.getCustomer().getId().equals(requester.getId())
                || booking.getProvider().getUser().getId().equals(requester.getId())
                || requester.getRole() == User.Role.ADMIN;
        if (!allowed) throw new IllegalStateException("Access denied");
        return toResponse(booking);
    }

    public Page<BookingResponse> getCustomerBookings(User customer, int page, int size) {
        return bookingRepository
                .findByCustomerOrderByCreatedAtDesc(customer, PageRequest.of(page, size))
                .map(this::toResponse);
    }

    public Page<BookingResponse> getProviderBookings(User providerUser, int page, int size) {
        Provider provider = providerRepository.findByUser(providerUser)
                .orElseThrow(() -> new IllegalStateException("Provider profile not found"));
        return bookingRepository
                .findByProviderOrderByCreatedAtDesc(provider, PageRequest.of(page, size))
                .map(this::toResponse);
    }

    // ── helpers ──────────────────────────────────────────────────────────────

    private Booking getBookingAuthorisedByProvider(UUID bookingId, User providerUser) {
        Booking booking = bookingRepository.findById(bookingId)
                .orElseThrow(() -> new IllegalStateException("Booking not found"));
        if (!booking.getProvider().getUser().getId().equals(providerUser.getId())) {
            throw new IllegalStateException("You are not the provider for this booking");
        }
        return booking;
    }

    private void assertStatus(Booking booking, BookingStatus expected) {
        if (booking.getStatus() != expected) {
            throw new IllegalStateException("Expected status " + expected + " but found " + booking.getStatus());
        }
    }

    public BookingResponse toResponse(Booking b) {
        String lastName = b.getCustomer().getLastName() != null ? b.getCustomer().getLastName() : "";
        return BookingResponse.builder()
                .id(b.getId())
                .status(b.getStatus().name())
                .scheduledStart(b.getScheduledStart())
                .scheduledEnd(b.getScheduledEnd())
                .initialPrice(b.getInitialPrice())
                .finalPrice(b.getFinalPrice())
                .serviceAddressLine(b.getServiceAddressLine())
                .serviceCity(b.getServiceCity())
                .customerNotes(b.getCustomerNotes())
                .serviceId(b.getService().getId())
                .serviceTitle(b.getService().getTitle())
                .providerId(b.getProvider().getId())
                .providerName(b.getProvider().getBusinessName())
                .providerPhone(b.getProvider().getUser().getPhone())
                .customerId(b.getCustomer().getId())
                .customerName(b.getCustomer().getFirstName() + " " + lastName)
                .createdAt(b.getCreatedAt())
                .build();
    }
}
