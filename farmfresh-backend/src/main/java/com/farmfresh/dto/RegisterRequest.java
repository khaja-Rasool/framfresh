package com.farmfresh.dto;

import com.farmfresh.entity.UserRole;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class RegisterRequest {
    private String username;
    private String email;
    private String password;
    private UserRole userType;
    private String phone;

    // Farmer details
    private String farmName;
    private String location;

    // Customer details
    private String deliveryAddress;
}
