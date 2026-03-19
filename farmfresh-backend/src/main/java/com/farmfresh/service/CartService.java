package com.farmfresh.service;

import com.farmfresh.dto.CartRequest;
import com.farmfresh.dto.CartResponse;

import java.util.List;

public interface CartService {
    CartResponse addToCart(CartRequest request, String username);

    List<CartResponse> getCart(String username);

    CartResponse updateCartItem(Long cartId, Double quantity, String username);

    void removeFromCart(Long cartId, String username);

    void clearCart(String username);
}
