package com.farmfresh.service;

import com.farmfresh.dto.ReviewRequest;
import com.farmfresh.dto.ReviewResponse;

import java.util.List;

public interface ReviewService {
    ReviewResponse addReview(ReviewRequest request, String username);

    List<ReviewResponse> getProductReviews(Long productId);

    List<ReviewResponse> getCustomerReviews(String username);
}
