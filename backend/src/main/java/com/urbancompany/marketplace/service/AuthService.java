package com.urbancompany.marketplace.service;

import com.urbancompany.marketplace.dto.*;
import com.urbancompany.marketplace.entity.Provider;
import com.urbancompany.marketplace.entity.RefreshToken;
import com.urbancompany.marketplace.entity.User;
import com.urbancompany.marketplace.repository.ProviderRepository;
import com.urbancompany.marketplace.repository.UserRepository;
import com.urbancompany.marketplace.security.CustomUserDetails;
import com.urbancompany.marketplace.security.JwtService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.client.RestTemplate;

import java.util.Map;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final ProviderRepository providerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final RefreshTokenService refreshTokenService;

    @Transactional
    public AuthResponse registerCustomer(RegisterCustomerRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalStateException("Email already registered");
        }

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.CUSTOMER)
                .build();
        userRepository.save(user);

        return buildAuthResponse(user);
    }

    @Transactional
    public AuthResponse registerProvider(RegisterProviderRequest request) {
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new IllegalStateException("Email already registered");
        }

        User user = User.builder()
                .firstName(request.getFirstName())
                .lastName(request.getLastName())
                .email(request.getEmail())
                .phone(request.getPhone())
                .passwordHash(passwordEncoder.encode(request.getPassword()))
                .role(User.Role.PROVIDER)
                .build();
        userRepository.save(user);

        // Create the linked Provider profile immediately
        Provider provider = Provider.builder()
                .user(user)
                .businessName(request.getBusinessName())
                .bio(request.getBio())
                .city(request.getCity())
                .state(request.getState())
                .pincode(request.getPincode())
                .addressLine(request.getAddressLine())
                .kycStatus(Provider.KycStatus.PENDING)
                .isActive(false) // inactive until KYC approved
                .build();
        providerRepository.save(provider);

        return buildAuthResponse(user);
    }

    public AuthResponse authenticate(AuthRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
        );

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new IllegalStateException("User not found"));

        if (!user.isActive()) {
            throw new IllegalStateException("Account is disabled. Contact support.");
        }

        return buildAuthResponse(user);
    }

    public AuthResponse refreshToken(RefreshTokenRequest request) {
        RefreshToken storedToken = refreshTokenService.verifyAndGet(request.getRefreshToken());
        User user = storedToken.getUser();
        String newAccessToken = jwtService.generateToken(new CustomUserDetails(user));
        // Issue a fresh refresh token (token rotation)
        RefreshToken newRefreshToken = refreshTokenService.createRefreshToken(user);

        return AuthResponse.builder()
                .accessToken(newAccessToken)
                .refreshToken(newRefreshToken.getToken())
                .role(user.getRole().name())
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .build();
    }

    public void logout(RefreshTokenRequest request) {
        RefreshToken token = refreshTokenService.verifyAndGet(request.getRefreshToken());
        refreshTokenService.revokeAllForUser(token.getUser());
    }

    @SuppressWarnings("unchecked")
    @Transactional
    public AuthResponse authenticateWithGoogle(GoogleAuthRequest request) {
        String url = "https://oauth2.googleapis.com/tokeninfo?id_token=" + request.getIdToken();
        RestTemplate restTemplate = new RestTemplate();
        Map<String, String> tokenInfo;
        try {
            tokenInfo = restTemplate.getForObject(url, Map.class);
        } catch (Exception e) {
            throw new IllegalStateException("Invalid or expired Google token");
        }

        if (tokenInfo == null || tokenInfo.get("email") == null) {
            throw new IllegalStateException("Google token did not contain a valid email");
        }

        String email = tokenInfo.get("email");
        String firstName = tokenInfo.getOrDefault("given_name", email.split("@")[0]);
        String lastName = tokenInfo.getOrDefault("family_name", "");

        User user = userRepository.findByEmail(email).orElseGet(() -> {
            User newUser = User.builder()
                    .firstName(firstName)
                    .lastName(lastName)
                    .email(email)
                    .passwordHash(passwordEncoder.encode(UUID.randomUUID().toString()))
                    .role(User.Role.CUSTOMER)
                    .build();
            return userRepository.save(newUser);
        });

        if (!user.isActive()) {
            throw new IllegalStateException("Account is disabled. Contact support.");
        }

        return buildAuthResponse(user);
    }

    private AuthResponse buildAuthResponse(User user) {
        CustomUserDetails userDetails = new CustomUserDetails(user);
        String accessToken = jwtService.generateToken(userDetails);
        RefreshToken refreshToken = refreshTokenService.createRefreshToken(user);

        return AuthResponse.builder()
                .accessToken(accessToken)
                .refreshToken(refreshToken.getToken())
                .role(user.getRole().name())
                .userId(user.getId())
                .email(user.getEmail())
                .firstName(user.getFirstName())
                .build();
    }
}
