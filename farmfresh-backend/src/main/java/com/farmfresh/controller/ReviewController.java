package com.farmfresh.controller;

import com.farmfresh.dto.MessageResponse;
import com.farmfresh.dto.ReviewRequest;
import com.farmfresh.dto.ReviewResponse;
import com.farmfresh.service.ReviewService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Review", description = "Product review and rating APIs")
@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ReviewController {

    private final ReviewService reviewService;

    @Operation(summary = "Add a product review", description = "Allows a customer to submit a review and rating for a product")
    @PostMapping("/reviews")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> addReview(@RequestBody ReviewRequest request, Authentication authentication) {
        try {
            ReviewResponse response = reviewService.addReview(request, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @Operation(summary = "Get reviews for a product", description = "Retrieves all reviews and ratings for a specific product")
    @GetMapping("/products/{id}/reviews")
    public ResponseEntity<List<ReviewResponse>> getProductReviews(@PathVariable Long id) {
        return ResponseEntity.ok(reviewService.getProductReviews(id));
    }

    @Operation(summary = "Get current customer's reviews", description = "Retrieves all reviews submitted by the authenticated customer")
    @GetMapping("/customer/reviews")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<ReviewResponse>> getCustomerReviews(Authentication authentication) {
        return ResponseEntity.ok(reviewService.getCustomerReviews(authentication.getName()));
    }
}
