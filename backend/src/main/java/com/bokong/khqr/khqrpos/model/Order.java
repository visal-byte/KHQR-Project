package com.bokong.khqr.khqrpos.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "orders")
@Getter @Setter
@NoArgsConstructor @AllArgsConstructor
@Builder
public class Order {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Double amount;
    private String currency; // "USD" or "KHR"

    @Enumerated(EnumType.STRING)
    private OrderStatus status;

    @Column(length = 1000)
    private String khqrString;

    private String md5Hash; // Cryptographic lookup trace tag
    private LocalDateTime expiresAt;
    private LocalDateTime createdAt;
}