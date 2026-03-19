package com.farmfresh.controller;

import com.farmfresh.dto.FarmerProfileRequest;
import com.farmfresh.dto.FarmerProfileResponse;
import com.farmfresh.dto.MessageResponse;
import com.farmfresh.service.FarmerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Farmer", description = "Farmer profile and inventory management APIs")
@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/farmers")
@RequiredArgsConstructor
public class FarmerController {

    private final FarmerService farmerService;

    @Operation(summary = "Get farmer profile", description = "Retrieves the profile of the currently authenticated farmer")
    @GetMapping("/profile")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<FarmerProfileResponse> getProfile(Authentication authentication) {
        return ResponseEntity.ok(farmerService.getProfile(authentication.getName()));
    }

    @PutMapping("/profile")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<?> updateProfile(@RequestBody FarmerProfileRequest request, Authentication authentication) {
        try {
            FarmerProfileResponse response = farmerService.updateProfile(request, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
}
