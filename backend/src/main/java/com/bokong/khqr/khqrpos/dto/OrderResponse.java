package com.bokong.khqr.khqrpos.dto;
import lombok.Data;

@Data
public class OrderResponse {
    private Long orderId;
    private Double amount;
    private String currency;
    private String khqrString;
    private String md5Hash;
    private String status;
    private long expiresAtTimestamp; // Milliseconds for React counter UI
}