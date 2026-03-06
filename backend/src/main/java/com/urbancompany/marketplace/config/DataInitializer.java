package com.urbancompany.marketplace.config;

import com.urbancompany.marketplace.entity.*;
import com.urbancompany.marketplace.entity.Provider.KycStatus;
import com.urbancompany.marketplace.entity.User.Role;
import com.urbancompany.marketplace.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final ServiceCategoryRepository categoryRepository;
    private final UserRepository userRepository;
    private final ProviderRepository providerRepository;
    private final MarketplaceServiceRepository serviceRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (categoryRepository.count() > 0) {
            log.info("Database already seeded — skipping initialization.");
            return;
        }

        log.info("Seeding database with sample categories, providers, and services...");

        // ── Categories ─────────────────────────────────────────────────────────
        ServiceCategory cleaning   = save("Cleaning",       "Professional home cleaning services");
        ServiceCategory pest       = save("Pest Control",   "Pest removal and prevention");
        ServiceCategory plumbing   = save("Plumbing",       "Plumbing repairs and installations");
        ServiceCategory appliances = save("Appliances",     "Appliance repair and servicing");
        ServiceCategory electrical = save("Electrical",     "Electrical work and repairs");
        ServiceCategory carpentry  = save("Carpentry",      "Custom carpentry and woodwork");
        ServiceCategory painting   = save("Home Painting",  "Interior and exterior painting");

        // ── Provider user ──────────────────────────────────────────────────────
        User providerUser = userRepository.save(User.builder()
                .email("provider@doorstep.com")
                .passwordHash(passwordEncoder.encode("Provider@123"))
                .firstName("DoorStep")
                .lastName("Pro")
                .role(Role.PROVIDER)
                .isVerified(true)
                .build());

        Provider provider = providerRepository.save(Provider.builder()
                .user(providerUser)
                .businessName("DoorStep Pro Services")
                .bio("Top-rated professional service provider with 5+ years of experience")
                .kycStatus(KycStatus.APPROVED)
                .city("Mumbai")
                .state("Maharashtra")
                .pincode("400001")
                .isActive(true)
                .build());

        // ── Admin user ─────────────────────────────────────────────────────────
        userRepository.save(User.builder()
                .email("admin@doorstep.com")
                .passwordHash(passwordEncoder.encode("Admin@123"))
                .firstName("Admin")
                .lastName("DoorStep")
                .role(Role.ADMIN)
                .isVerified(true)
                .build());

        // ── Services ───────────────────────────────────────────────────────────
        svc(provider, cleaning,   "Deep Home Cleaning",          "Thorough top-to-bottom cleaning of your entire home",           1299, 180);
        svc(provider, pest,       "Pest Control",                "Complete pest removal and prevention treatment",                  799,  90);
        svc(provider, plumbing,   "Bathroom & Kitchen Repairs",  "Fix leaks, clogs, and all plumbing issues",                      499,  60);
        svc(provider, appliances, "AC Deep Service",             "Deep cleaning and full servicing of AC units",                   1099, 120);
        svc(provider, electrical, "Full Home Electrical Work",   "Complete electrical repairs and new fitting installation",        899, 120);
        svc(provider, carpentry,  "Custom Carpentry",            "Custom furniture, repairs, and woodwork solutions",              1499, 180);
        svc(provider, cleaning,   "Sofa & Carpet Shampooing",    "Deep shampoo cleaning for sofas and carpets",                   1599, 150);
        svc(provider, plumbing,   "Water Tank Cleaning",         "Professional cleaning of overhead and underground water tanks",   649, 120);
        svc(provider, painting,   "Full Home Painting",          "Premium quality interior and exterior painting",                 3999, 300);

        log.info("Database seeding complete. Provider login: provider@doorstep.com / Provider@123");
    }

    private ServiceCategory save(String name, String description) {
        return categoryRepository.save(ServiceCategory.builder()
                .name(name)
                .description(description)
                .build());
    }

    private void svc(Provider provider, ServiceCategory category,
                     String title, String description, int price, int durationMinutes) {
        serviceRepository.save(MarketplaceService.builder()
                .provider(provider)
                .category(category)
                .title(title)
                .description(description)
                .basePrice(new BigDecimal(price))
                .durationMinutes(durationMinutes)
                .isActive(true)
                .build());
    }
}
