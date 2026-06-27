package com.bokong.khqr.khqrpos.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Configuration;

@Configuration
@Getter @Setter
public class BakongConfig {
    @Value("${bakong.api.account-name}") private String accountName;
    @Value("${bakong.api.account-username}") private String accountUsername;
    @Value("${bakong.api.phone-number}") private String phoneNumber;
    @Value("${bakong.api.access-token}") private String accessToken;
    @Value("${bakong.api.base-url}") private String baseUrl;
}