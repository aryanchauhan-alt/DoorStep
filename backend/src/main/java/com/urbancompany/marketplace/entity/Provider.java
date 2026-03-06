package com.urbancompany.marketplace.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "providers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Provider {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false)
    private String businessName;

    private String bio;

    @Column(columnDefinition = "jsonb")
    @JdbcTypeCode(SqlTypes.JSON)
    private String kycData;

    @Enumerated(EnumType.STRING)
    private KycStatus kycStatus;

    private String addressLine;
    private String city;
    private String state;
    private String pincode;

    private Double latitude;
    private Double longitude;

    @Column(precision = 5, scale = 2)
    private BigDecimal aiRankingScore; // AI maintained score

    private boolean isActive;

    public enum KycStatus {
        PENDING, APPROVED, REJECTED
    }
}
