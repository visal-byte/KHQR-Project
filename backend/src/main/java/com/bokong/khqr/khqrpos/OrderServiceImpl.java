package com.bokong.khqr.khqrpos;

// Import Official NBC Core SDK Elements
import com.bokong.khqr.khqrpos.config.BakongConfig;
import com.bokong.khqr.khqrpos.dto.OrderRequest;
import com.bokong.khqr.khqrpos.dto.OrderResponse;
import com.bokong.khqr.khqrpos.model.Order;
import com.bokong.khqr.khqrpos.model.OrderStatus;
import com.bokong.khqr.khqrpos.repository.OrderRepository;
import com.bokong.khqr.khqrpos.service.OrderService;
import kh.gov.nbc.bakong_khqr.BakongKHQR;
import kh.gov.nbc.bakong_khqr.model.IndividualInfo;
import kh.gov.nbc.bakong_khqr.model.KHQRCurrency;
import kh.gov.nbc.bakong_khqr.model.KHQRData;
import kh.gov.nbc.bakong_khqr.model.KHQRResponse;

import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import org.springframework.http.*;

import java.time.LocalDateTime;
import java.time.ZoneOffset;
import java.util.HashMap;
import java.util.Map;

@Service
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final BakongConfig bakongConfig;
    private final RestTemplate restTemplate = new RestTemplate();

    public OrderServiceImpl(OrderRepository orderRepository, BakongConfig bakongConfig) {
        this.orderRepository = orderRepository;
        this.bakongConfig = bakongConfig;
    }

    @Override
    public OrderResponse createOrderAndQR(OrderRequest request) {
        LocalDateTime now = LocalDateTime.now();
        LocalDateTime expirationTime = now.plusMinutes(5); // Explicit 5-minute checkout window
        long expiryTimestampMs = expirationTime.toInstant(ZoneOffset.UTC).toEpochMilli();

        // Initialize NBC Model Parameters
        IndividualInfo individualInfo = new IndividualInfo();
        individualInfo.setBakongAccountId(bakongConfig.getAccountUsername());
        individualInfo.setMerchantName(bakongConfig.getAccountName());
        individualInfo.setMobileNumber(bakongConfig.getPhoneNumber());
        individualInfo.setAmount(request.getAmount());
        individualInfo.setMerchantCity("PHNOM PENH");
        individualInfo.setPurposeOfTransaction("POS System Checkout");
        individualInfo.setExpirationTimestamp(expiryTimestampMs);

        if ("USD".equalsIgnoreCase(request.getCurrency())) {
            individualInfo.setCurrency(KHQRCurrency.USD);
        } else {
            individualInfo.setCurrency(KHQRCurrency.KHR);
        }

        // 2. Generate using Official SDK
        KHQRResponse<KHQRData> sdkResponse = BakongKHQR.generateIndividual(individualInfo);

        if (sdkResponse.getKHQRStatus().getCode() != 0) {
            throw new RuntimeException("Bakong Compilation Failed: " + sdkResponse.getKHQRStatus().getMessage());
        }

        // Extract the typed data class instead of leaving it generic
        kh.gov.nbc.bakong_khqr.model.KHQRData qrData = (kh.gov.nbc.bakong_khqr.model.KHQRData) sdkResponse.getData();

        // Now getQr() and getMd5() will resolve cleanly!
        String actualKhqrString = qrData.getQr();
        String generatedMd5 = qrData.getMd5();
        // Record metrics to Local PostgreSQL database
        Order order = Order.builder()
                .amount(request.getAmount())
                .currency(request.getCurrency().toUpperCase())
                .status(OrderStatus.PENDING)
                .khqrString(actualKhqrString)
                .md5Hash(generatedMd5)
                .createdAt(now)
                .expiresAt(expirationTime)
                .build();

        order = orderRepository.save(order);

        // Map payload attributes back out to frontend
        OrderResponse response = new OrderResponse();
        response.setOrderId(order.getId());
        response.setAmount(order.getAmount());
        response.setCurrency(order.getCurrency());
        response.setKhqrString(actualKhqrString);
        response.setMd5Hash(generatedMd5);
        response.setStatus(order.getStatus().name());
        response.setExpiresAtTimestamp(expiryTimestampMs);

        return response;
    }

    @Override
    public String checkAndUpdateStatus(String md5Hash) {
        Order order = orderRepository.findByMd5Hash(md5Hash)
                .orElseThrow(
                        () -> new RuntimeException("Target tracking sequence not found inside local system memory"));

        if (order.getStatus() != OrderStatus.PENDING) {
            return order.getStatus().name();
        }

        // Handle internal timeout check ahead of external transaction inquiries
        if (LocalDateTime.now().isAfter(order.getExpiresAt())) {
            order.setStatus(OrderStatus.EXPIRED);
            orderRepository.save(order);
            return order.getStatus().name();
        }

        // Dispatch status inquiry packet to NBC SIT endpoints
        String url = bakongConfig.getBaseUrl() + "/check_transaction_by_md5";
        HttpHeaders headers = new HttpHeaders();
        headers.setBearerAuth(bakongConfig.getAccessToken());
        headers.setContentType(MediaType.APPLICATION_JSON);

        Map<String, String> body = new HashMap<>();
        body.put("md5", md5Hash);

        HttpEntity<Map<String, String>> entity = new HttpEntity<>(body, headers);

        try {
            ResponseEntity<Map> response = restTemplate.postForEntity(url, entity, Map.class);
            if (response.getStatusCode() == HttpStatus.OK && response.getBody() != null) {
                Map<String, Object> responseData = (Map<String, Object>) response.getBody().get("data");
                if (responseData != null) {
                    String externalStatus = String.valueOf(responseData.get("status"));
                    if ("PAID".equalsIgnoreCase(externalStatus)) {
                        order.setStatus(OrderStatus.PAID);
                        orderRepository.save(order);
                    }
                }
            }
        } catch (Exception e) {
            System.err.println("API error connection tracking fallback: " + e.getMessage());
        }

        return order.getStatus().name();
    }
}