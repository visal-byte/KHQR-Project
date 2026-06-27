package com.bokong.khqr.khqrpos.controller;


import com.bokong.khqr.khqrpos.dto.OrderRequest;
import com.bokong.khqr.khqrpos.dto.OrderResponse;
import com.bokong.khqr.khqrpos.service.OrderService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/api/orders")
@CrossOrigin(origins = "*") // Allows access from front-end applications running on alternative port setups
public class OrderController {

    private final OrderService orderService;

    public OrderController(OrderService orderService) {
        this.orderService = orderService;
    }

    @PostMapping("/checkout")
    public ResponseEntity<OrderResponse> checkout(@RequestBody OrderRequest request) {
        return ResponseEntity.ok(orderService.createOrderAndQR(request));
    }

    @GetMapping("/status/{md5Hash}")
    public ResponseEntity<Map<String, String>> checkStatus(@PathVariable String md5Hash) {
        String currentStatus = orderService.checkAndUpdateStatus(md5Hash);
        return ResponseEntity.ok(Map.of("status", currentStatus));
    }
}