package com.farmfresh.service;

import com.farmfresh.dto.FarmerProfileRequest;
import com.farmfresh.dto.FarmerProfileResponse;

public interface FarmerService {
    FarmerProfileResponse getProfile(String username);

    FarmerProfileResponse updateProfile(FarmerProfileRequest request, String username);
}
