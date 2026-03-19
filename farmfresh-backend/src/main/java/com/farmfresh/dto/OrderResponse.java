package com.farmfresh.dto;

import com.farmfresh.entity.OrderStatus;
import com.farmfresh.entity.PaymentStatus;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import com.farmfresh.entity.PaymentMethod;
import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class OrderResponse {
    private Long id;
    private Long customerId;
    private LocalDateTime orderDate;
    private BigDecimal totalAmount;
    private OrderStatus status;
    private String deliveryAddress;
    private PaymentStatus paymentStatus;
    private PaymentMethod paymentMethod;
    private String upiId;
    private List<OrderItemResponse> items;
}
