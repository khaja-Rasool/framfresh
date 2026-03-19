package com.farmfresh.service;

import com.farmfresh.dto.CustomerProfileRequest;
import com.farmfresh.dto.CustomerProfileResponse;

public interface CustomerService {
    CustomerProfileResponse getProfile(String username);

    CustomerProfileResponse updateProfile(CustomerProfileRequest request, String username);
}
