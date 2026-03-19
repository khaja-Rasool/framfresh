package com.farmfresh.service;

import com.farmfresh.dto.ProductRequest;
import com.farmfresh.dto.ProductResponse;

import java.util.List;

public interface ProductService {
    ProductResponse addProduct(ProductRequest request, String username);

    ProductResponse updateProduct(Long productId, ProductRequest request, String username);

    void deleteProduct(Long productId, String username);

    List<ProductResponse> getProductsByFarmer(String username);

    List<ProductResponse> getAllActiveProducts();

    ProductResponse getProductDetails(Long productId);

    List<ProductResponse> searchProducts(String query);
}
