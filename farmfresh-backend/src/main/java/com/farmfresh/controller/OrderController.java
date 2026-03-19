package com.farmfresh.controller;

import com.farmfresh.dto.MessageResponse;
import com.farmfresh.dto.OrderRequest;
import com.farmfresh.dto.OrderResponse;
import com.farmfresh.entity.OrderStatus;
import com.farmfresh.service.OrderService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Order", description = "Order management APIs")
@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api")
@RequiredArgsConstructor
public class OrderController {

    private final OrderService orderService;

    // Customer APIs
    @Operation(summary = "Place a new order", description = "Creates a new order for the authenticated customer")
    @PostMapping("/orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> placeOrder(@RequestBody OrderRequest request, Authentication authentication) {
        try {
            OrderResponse response = orderService.placeOrder(request, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @Operation(summary = "Get order history", description = "Retrieves the order history for the authenticated customer")
    @GetMapping("/orders")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<OrderResponse>> getOrderHistory(Authentication authentication) {
        return ResponseEntity.ok(orderService.getOrderHistory(authentication.getName()));
    }

    @GetMapping("/orders/{id}")
    @PreAuthorize("hasRole('CUSTOMER') or hasRole('FARMER') or hasRole('ADMIN')")
    public ResponseEntity<?> getOrderDetails(@PathVariable Long id, Authentication authentication) {
        try {
            return ResponseEntity.ok(orderService.getOrderDetails(id, authentication.getName()));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    // Farmer APIs
    @GetMapping("/farmers/orders")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<List<OrderResponse>> getFarmerOrders(Authentication authentication) {
        return ResponseEntity.ok(orderService.getFarmerOrders(authentication.getName()));
    }

    @PutMapping("/farmers/orders/{id}/status")
    @PreAuthorize("hasRole('FARMER')")
    public ResponseEntity<?> updateOrderStatus(@PathVariable Long id, @RequestParam OrderStatus status,
            Authentication authentication) {
        try {
            OrderResponse response = orderService.updateOrderStatus(id, status, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    // Admin APIs
    @GetMapping("/admin/orders")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<OrderResponse>> getAllOrders() {
        return ResponseEntity.ok(orderService.getAllOrders());
    }

    @PutMapping("/admin/orders/{id}/resolve")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> resolveOrderDispute(@PathVariable Long id, @RequestParam OrderStatus status,
            Authentication authentication) {
        try {
            OrderResponse response = orderService.updateOrderStatus(id, status, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
}
