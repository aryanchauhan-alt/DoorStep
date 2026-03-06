package com.urbancompany.marketplace.dto;

import lombok.*;
import java.util.UUID;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class AuthResponse {
    private String accessToken;
    private String refreshToken;
    private String role;
    private UUID userId;
    private String email;
    private String firstName;
}
