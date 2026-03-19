package com.farmfresh.controller;

import com.farmfresh.dto.CartRequest;
import com.farmfresh.dto.CartResponse;
import com.farmfresh.dto.MessageResponse;
import com.farmfresh.service.CartService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Cart", description = "Shopping cart management APIs")
@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/cart")
@RequiredArgsConstructor
public class CartController {

    private final CartService cartService;

    @Operation(summary = "Add item to cart", description = "Adds a product to the user's shopping cart")
    @PostMapping("/add")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> addToCart(@RequestBody CartRequest request, Authentication authentication) {
        try {
            CartResponse response = cartService.addToCart(request, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @Operation(summary = "Get shopping cart", description = "Retrieves the current authenticated customer's shopping cart items")
    @GetMapping
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<List<CartResponse>> getCart(Authentication authentication) {
        return ResponseEntity.ok(cartService.getCart(authentication.getName()));
    }

    @Operation(summary = "Update cart item quantity", description = "Updates the quantity of a specific item in the shopping cart")
    @PutMapping("/item/{id}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> updateCartItem(@PathVariable Long id, @RequestParam Double quantity,
            Authentication authentication) {
        try {
            CartResponse response = cartService.updateCartItem(id, quantity, authentication.getName());
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }

    @Operation(summary = "Remove item from cart", description = "Deletes an item from the current authenticated customer's shopping cart")
    @DeleteMapping("/item/{id}")
    @PreAuthorize("hasRole('CUSTOMER')")
    public ResponseEntity<?> removeCartItem(@PathVariable Long id, Authentication authentication) {
        try {
            cartService.removeFromCart(id, authentication.getName());
            return ResponseEntity.ok(new MessageResponse("Item removed from cart"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(new MessageResponse(e.getMessage()));
        }
    }
}
