package com.bokong.khqr.khqrpos.dto;
import lombok.Data;

@Data
public class OrderRequest {
    private Double amount;
    private String currency; // "USD" or "KHR"
}