package com.farmfresh.dto;

import com.farmfresh.entity.PaymentStatus;
import com.farmfresh.entity.PaymentMethod;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class OrderRequest {
    private String deliveryAddress;
    private PaymentStatus paymentStatus;
    private PaymentMethod paymentMethod;
    private String upiId;
}
