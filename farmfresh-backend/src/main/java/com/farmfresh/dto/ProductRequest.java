package com.farmfresh.dto;

import com.farmfresh.entity.UnitType;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class ProductRequest {
    private String name;
    private String description;
    private BigDecimal unitPrice;
    private UnitType unitType;
    private Double availableQuantity;
    private String imageUrl;
    private Long categoryId;
}
