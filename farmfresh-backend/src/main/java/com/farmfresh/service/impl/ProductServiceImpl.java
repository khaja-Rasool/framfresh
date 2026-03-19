package com.farmfresh.service.impl;

import com.farmfresh.dto.ProductRequest;
import com.farmfresh.dto.ProductResponse;
import com.farmfresh.entity.Category;
import com.farmfresh.entity.Farmer;
import com.farmfresh.entity.Product;
import com.farmfresh.entity.User;
import com.farmfresh.repository.CategoryRepository;
import com.farmfresh.repository.FarmerRepository;
import com.farmfresh.repository.ProductRepository;
import com.farmfresh.repository.UserRepository;
import com.farmfresh.service.ProductService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ProductServiceImpl implements ProductService {

    private final ProductRepository productRepository;
    private final FarmerRepository farmerRepository;
    private final CategoryRepository categoryRepository;
    private final UserRepository userRepository;

    @Override
    public ProductResponse addProduct(ProductRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Farmer farmer = farmerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Farmer profile not found"));
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        Product product = Product.builder()
                .farmer(farmer)
                .category(category)
                .name(request.getName())
                .description(request.getDescription())
                .unitPrice(request.getUnitPrice())
                .unitType(request.getUnitType())
                .availableQuantity(request.getAvailableQuantity())
                .imageUrl(request.getImageUrl())
                .isActive(true)
                .build();

        return mapToResponse(productRepository.save(product));
    }

    @Override
    public ProductResponse updateProduct(Long productId, ProductRequest request, String username) {
        Product product = validateAndGetProduct(productId, username);
        Category category = categoryRepository.findById(request.getCategoryId())
                .orElseThrow(() -> new RuntimeException("Category not found"));

        product.setName(request.getName());
        product.setDescription(request.getDescription());
        product.setUnitPrice(request.getUnitPrice());
        product.setUnitType(request.getUnitType());
        product.setAvailableQuantity(request.getAvailableQuantity());
        product.setImageUrl(request.getImageUrl());
        product.setCategory(category);

        return mapToResponse(productRepository.save(product));
    }

    @Override
    public void deleteProduct(Long productId, String username) {
        Product product = validateAndGetProduct(productId, username);
        product.setActive(false);
        productRepository.save(product);
    }

    @Override
    public List<ProductResponse> getProductsByFarmer(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Farmer farmer = farmerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Farmer profile not found"));

        return productRepository.findByFarmerId(farmer.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public List<ProductResponse> getAllActiveProducts() {
        return productRepository.findAll().stream()
                .filter(Product::isActive)
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    public ProductResponse getProductDetails(Long productId) {
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));
        return mapToResponse(product);
    }

    @Override
    public List<ProductResponse> searchProducts(String query) {
        return productRepository.findByNameContainingIgnoreCase(query).stream()
                .filter(Product::isActive)
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    private Product validateAndGetProduct(Long productId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Farmer farmer = farmerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Farmer profile not found"));
        Product product = productRepository.findById(productId)
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (!product.getFarmer().getId().equals(farmer.getId())) {
            throw new RuntimeException("You are not authorized to modify this product");
        }
        return product;
    }

    private ProductResponse mapToResponse(Product product) {
        return ProductResponse.builder()
                .id(product.getId())
                .name(product.getName())
                .description(product.getDescription())
                .unitPrice(product.getUnitPrice())
                .unitType(product.getUnitType())
                .availableQuantity(product.getAvailableQuantity())
                .imageUrl(product.getImageUrl())
                .categoryName(product.getCategory().getName())
                .farmerName(product.getFarmer().getFarmName())
                .farmerId(product.getFarmer().getId())
                .isActive(product.isActive())
                .build();
    }
}
