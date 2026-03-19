package com.farmfresh.service.impl;

import com.farmfresh.dto.ReviewRequest;
import com.farmfresh.dto.ReviewResponse;
import com.farmfresh.entity.Customer;
import com.farmfresh.entity.Product;
import com.farmfresh.entity.Review;
import com.farmfresh.entity.User;
import com.farmfresh.repository.CustomerRepository;
import com.farmfresh.repository.ProductRepository;
import com.farmfresh.repository.ReviewRepository;
import com.farmfresh.repository.UserRepository;
import com.farmfresh.service.ReviewService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ReviewServiceImpl implements ReviewService {

    private final ReviewRepository reviewRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;

    @Override
    public ReviewResponse addReview(ReviewRequest request, String username) {
        Customer customer = getCustomerByUsername(username);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        Review review = Review.builder()
                .product(product)
                .customer(customer)
                .rating(request.getRating())
                .comment(request.getComment())
                .build();

        return mapToResponse(reviewRepository.save(review));
    }

    @Override
    public List<ReviewResponse> getProductReviews(Long productId) {
        return reviewRepository.findByProductId(productId).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ReviewResponse> getCustomerReviews(String username) {
        Customer customer = getCustomerByUsername(username);
        return reviewRepository.findByCustomerId(customer.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private Customer getCustomerByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return customerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Customer profile not found"));
    }

    private ReviewResponse mapToResponse(Review review) {
        return ReviewResponse.builder()
                .id(review.getId())
                .productId(review.getProduct().getId())
                .customerName(review.getCustomer().getUser().getUsername())
                .rating(review.getRating())
                .comment(review.getComment())
                .reviewDate(review.getReviewDate())
                .build();
    }
}
