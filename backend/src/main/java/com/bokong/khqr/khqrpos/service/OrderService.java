package com.bokong.khqr.khqrpos.service;


import com.bokong.khqr.khqrpos.dto.OrderRequest;
import com.bokong.khqr.khqrpos.dto.OrderResponse;

public interface OrderService {
    OrderResponse createOrderAndQR(OrderRequest request);
    String checkAndUpdateStatus(String md5Hash);
}