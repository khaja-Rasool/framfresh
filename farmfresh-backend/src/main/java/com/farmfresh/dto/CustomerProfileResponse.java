package com.farmfresh.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CustomerProfileResponse {
    private Long id;
    private Long userId;
    private String deliveryAddress;
    private String preferredPaymentMethod;
    private String username;
    private String email;
    private String phone;
}
