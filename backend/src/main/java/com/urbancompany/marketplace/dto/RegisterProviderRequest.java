package com.urbancompany.marketplace.dto;

import jakarta.validation.constraints.*;
import lombok.*;

@Data @Builder @AllArgsConstructor @NoArgsConstructor
public class RegisterProviderRequest {

    @Email(message = "Valid email required")
    @NotBlank(message = "Email is required")
    private String email;

    @NotBlank(message = "Password is required")
    @Size(min = 8, message = "Password must be at least 8 characters")
    private String password;

    @NotBlank(message = "First name is required")
    private String firstName;

    private String lastName;

    @NotBlank(message = "Phone is required")
    @Pattern(regexp = "^[6-9]\\d{9}$", message = "Valid 10-digit Indian mobile number required")
    private String phone;

    @NotBlank(message = "Business name is required")
    private String businessName;

    private String bio;

    @NotBlank(message = "City is required")
    private String city;

    private String state;
    private String pincode;
    private String addressLine;
}
