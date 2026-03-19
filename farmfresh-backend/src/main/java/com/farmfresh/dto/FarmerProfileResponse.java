package com.farmfresh.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class FarmerProfileResponse {
    private Long id;
    private Long userId;
    private String farmName;
    private String location;
    private String address;
    private String bankDetails;
    private String verificationStatus;
    private String username;
    private String email;
    private String phone;
}
