package com.farmfresh.service.impl;

import com.farmfresh.dto.FarmerProfileRequest;
import com.farmfresh.dto.FarmerProfileResponse;
import com.farmfresh.entity.Farmer;
import com.farmfresh.entity.User;
import com.farmfresh.repository.FarmerRepository;
import com.farmfresh.repository.UserRepository;
import com.farmfresh.service.FarmerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class FarmerServiceImpl implements FarmerService {

    private final FarmerRepository farmerRepository;
    private final UserRepository userRepository;

    @Override
    public FarmerProfileResponse getProfile(String username) {
        return mapToResponse(getFarmerProfileByUsername(username));
    }

    @Override
    public FarmerProfileResponse updateProfile(FarmerProfileRequest request, String username) {
        Farmer farmer = getFarmerProfileByUsername(username);
        User user = farmer.getUser();

        farmer.setFarmName(request.getFarmName());
        farmer.setLocation(request.getLocation());
        farmer.setAddress(request.getAddress());
        farmer.setBankDetails(request.getBankDetails());
        user.setPhone(request.getPhone());

        userRepository.save(user);
        return mapToResponse(farmerRepository.save(farmer));
    }

    private Farmer getFarmerProfileByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return farmerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Farmer profile not found"));
    }

    private FarmerProfileResponse mapToResponse(Farmer farmer) {
        User user = farmer.getUser();
        return FarmerProfileResponse.builder()
                .id(farmer.getId())
                .userId(user.getId())
                .farmName(farmer.getFarmName())
                .location(farmer.getLocation())
                .address(farmer.getAddress())
                .bankDetails(farmer.getBankDetails())
                .verificationStatus(farmer.getVerificationStatus())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .build();
    }
}
