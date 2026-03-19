package com.farmfresh.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import com.farmfresh.entity.UnitType;
import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class OrderItemResponse {
    private Long id;
    private Long productId;
    private String productName;
    private String farmerName;
    private Double quantity;
    private BigDecimal unitPrice;
    private UnitType unitType;
    private BigDecimal subtotal;
}
