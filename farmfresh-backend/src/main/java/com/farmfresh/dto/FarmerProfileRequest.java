package com.farmfresh.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class FarmerProfileRequest {
    private String farmName;
    private String location;
    private String address;
    private String bankDetails;
    private String phone;
}
