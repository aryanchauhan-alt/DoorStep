package com.urbancompany.marketplace.service;

import com.urbancompany.marketplace.dto.ReviewRequest;
import com.urbancompany.marketplace.dto.ReviewResponse;
import com.urbancompany.marketplace.entity.*;
import com.urbancompany.marketplace.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ReviewService {

    private final ReviewRepository reviewRepository;
    private final BookingRepository bookingRepository;

    @Transactional
    public ReviewResponse submitReview(User customer, ReviewRequest request) {
        Booking booking = bookingRepository.findById(request.getBookingId())
                .orElseThrow(() -> new IllegalStateException("Booking not found"));

        if (!booking.getCustomer().getId().equals(customer.getId())) {
            throw new IllegalStateException("You can only review your own bookings");
        }
        if (booking.getStatus() != Booking.BookingStatus.COMPLETED) {
            throw new IllegalStateException("You can only review completed bookings");
        }
        if (reviewRepository.existsByBookingId(request.getBookingId())) {
            throw new IllegalStateException("You have already reviewed this booking");
        }

        Review review = Review.builder()
                .booking(booking)
                .customer(customer)
                .provider(booking.getProvider())
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        return toResponse(reviewRepository.save(review));
    }

    public Page<ReviewResponse> getProviderReviews(UUID providerId, int page, int size) {
        return reviewRepository
                .findByProvider_IdOrderByCreatedAtDesc(providerId, PageRequest.of(page, size))
                .map(this::toResponse);
    }

    private ReviewResponse toResponse(Review r) {
        String lastName = r.getCustomer().getLastName() != null ? r.getCustomer().getLastName() : "";
        return ReviewResponse.builder()
                .id(r.getId())
                .bookingId(r.getBooking().getId())
                .customerId(r.getCustomer().getId())
                .customerName(r.getCustomer().getFirstName() + " " + lastName)
                .providerId(r.getProvider().getId())
                .providerName(r.getProvider().getBusinessName())
                .rating(r.getRating())
                .comment(r.getComment())
                .createdAt(r.getCreatedAt())
                .build();
    }
}
