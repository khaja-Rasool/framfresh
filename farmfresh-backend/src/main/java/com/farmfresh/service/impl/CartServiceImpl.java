package com.farmfresh.service.impl;

import com.farmfresh.dto.CartRequest;
import com.farmfresh.dto.CartResponse;
import com.farmfresh.entity.Cart;
import com.farmfresh.entity.Customer;
import com.farmfresh.entity.Product;
import com.farmfresh.entity.User;
import com.farmfresh.repository.CartRepository;
import com.farmfresh.repository.CustomerRepository;
import com.farmfresh.repository.ProductRepository;
import com.farmfresh.repository.UserRepository;
import com.farmfresh.service.CartService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class CartServiceImpl implements CartService {

    private final CartRepository cartRepository;
    private final CustomerRepository customerRepository;
    private final ProductRepository productRepository;
    private final UserRepository userRepository;

    @Override
    @Transactional
    public CartResponse addToCart(CartRequest request, String username) {
        Customer customer = getCustomerByUsername(username);
        Product product = productRepository.findById(request.getProductId())
                .orElseThrow(() -> new RuntimeException("Product not found"));

        if (!product.isActive() || product.getAvailableQuantity() < request.getQuantity()) {
            throw new RuntimeException("Product is not available in requested quantity");
        }

        Optional<Cart> existingCartItem = cartRepository.findByCustomerIdAndProductId(customer.getId(),
                product.getId());
        Cart cartItem;

        if (existingCartItem.isPresent()) {
            cartItem = existingCartItem.get();
            double newQuantity = cartItem.getQuantity() + request.getQuantity();
            if (product.getAvailableQuantity() < newQuantity) {
                throw new RuntimeException("Not enough stock available");
            }
            cartItem.setQuantity(newQuantity);
        } else {
            cartItem = Cart.builder()
                    .customer(customer)
                    .product(product)
                    .quantity(request.getQuantity())
                    .build();
        }

        return mapToResponse(cartRepository.save(cartItem));
    }

    @Override
    public List<CartResponse> getCart(String username) {
        Customer customer = getCustomerByUsername(username);
        return cartRepository.findByCustomerId(customer.getId()).stream()
                .map(this::mapToResponse)
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public CartResponse updateCartItem(Long cartId, Double quantity, String username) {
        Customer customer = getCustomerByUsername(username);
        Cart cartItem = cartRepository.findById(cartId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (!cartItem.getCustomer().getId().equals(customer.getId())) {
            throw new RuntimeException("Unauthorized to modify this cart item");
        }

        if (cartItem.getProduct().getAvailableQuantity() < quantity) {
            throw new RuntimeException("Not enough stock available");
        }

        cartItem.setQuantity(quantity);
        return mapToResponse(cartRepository.save(cartItem));
    }

    @Override
    @Transactional
    public void removeFromCart(Long cartId, String username) {
        Customer customer = getCustomerByUsername(username);
        Cart cartItem = cartRepository.findById(cartId)
                .orElseThrow(() -> new RuntimeException("Cart item not found"));

        if (!cartItem.getCustomer().getId().equals(customer.getId())) {
            throw new RuntimeException("Unauthorized to remove this cart item");
        }

        cartRepository.delete(cartItem);
    }

    @Override
    @Transactional
    public void clearCart(String username) {
        Customer customer = getCustomerByUsername(username);
        cartRepository.deleteByCustomerId(customer.getId());
    }

    private Customer getCustomerByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return customerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Customer profile not found"));
    }

    private CartResponse mapToResponse(Cart cart) {
        BigDecimal subtotal = cart.getProduct().getUnitPrice().multiply(BigDecimal.valueOf(cart.getQuantity()));
        return CartResponse.builder()
                .id(cart.getId())
                .productId(cart.getProduct().getId())
                .productName(cart.getProduct().getName())
                .imageUrl(cart.getProduct().getImageUrl())
                .quantity(cart.getQuantity())
                .unitPrice(cart.getProduct().getUnitPrice())
                .unitType(cart.getProduct().getUnitType())
                .subtotal(subtotal)
                .build();
    }
}
