package com.farmfresh.controller;

import com.farmfresh.dto.MessageResponse;
import com.farmfresh.dto.ProductRequest;
import com.farmfresh.dto.ProductResponse;
import com.farmfresh.service.ProductService;
import lombok.RequiredArgsConstructor;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Product", description = "Product management APIs")
@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class ProductController {

    private final ProductService productService;

    // Public APIs
    @Operation(summary = "Get all active products", description = "Retrieves a list of all products that are currently active in the marketplace")
    @GetMapping("/products")
    public ResponseEntity<List<ProductResponse>> getAllProducts() {
        return ResponseEntity.ok(productService.getAllActiveProducts());
    }

    @Operation(summary = "Get product details by ID", description = "Retrieves detailed information about a specific product")
    @GetMapping("/products/{id}")
    public ResponseEntity<?> getProductDetails(@PathVariable Long id) {
        try {
            return ResponseEntity.ok(productService.getProductDetails(id));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @GetMapping("/products/search")
    public ResponseEntity<List<ProductResponse>> searchProducts(@RequestParam String q) {
        return ResponseEntity.ok(productService.searchProducts(q));
    }

    // Farmer APIs
    @Operation(summary = "Add a new product", description = "Allows a farmer to add a new product to their inventory")
    @PostMapping("/farmers/products")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<?> addProduct(@RequestBody ProductRequest request, Authentication authentication) {
        try {
            ProductResponse response = productService.addProduct(request, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error adding product: " + e.getMessage()));
        }
    }

    @GetMapping("/farmers/products")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<?> getFarmerProducts(Authentication authentication) {
        try {
            return ResponseEntity.ok(productService.getProductsByFarmer(authentication.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error fetching products: " + e.getMessage()));
        }
    }

    @PutMapping("/farmers/products/{id}")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<?> updateProduct(@PathVariable Long id, @RequestBody ProductRequest request,
            Authentication authentication) {
        try {
            ProductResponse response = productService.updateProduct(id, request, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error updating product: " + e.getMessage()));
        }
    }

    @DeleteMapping("/farmers/products/{id}")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<?> deleteProduct(@PathVariable Long id, Authentication authentication) {
        try {
            productService.deleteProduct(id, authentication.getName());
            return ResponseEntity.ok(new MessageResponse("Product deleted successfully"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse("Error deleting product: " + e.getMessage()));
        }
    }
}
