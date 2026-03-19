package com.farmfresh.service.impl;

import com.farmfresh.dto.OrderItemResponse;
import com.farmfresh.dto.OrderRequest;
import com.farmfresh.dto.OrderResponse;
import com.farmfresh.entity.*;
import com.farmfresh.repository.*;
import com.farmfresh.service.OrderService;
import com.farmfresh.service.NotificationService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrderServiceImpl implements OrderService {

    private final OrderRepository orderRepository;
    private final OrderItemRepository orderItemRepository;
    private final CartRepository cartRepository;
    private final ProductRepository productRepository;
    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;
    private final FarmerRepository farmerRepository;
    private final NotificationService notificationService;

    @Override
    @Transactional
    public OrderResponse placeOrder(OrderRequest request, String username) {
        Customer customer = getCustomerByUsername(username);
        List<Cart> cartItems = cartRepository.findByCustomerId(customer.getId());

        if (cartItems.isEmpty()) {
            throw new RuntimeException("Cart is empty");
        }

        BigDecimal totalAmount = BigDecimal.ZERO;
        for (Cart item : cartItems) {
            Product product = item.getProduct();
            if (!product.isActive() || product.getAvailableQuantity() < item.getQuantity()) {
                throw new RuntimeException("Product " + product.getName() + " is out of stock or unavailable");
            }
            BigDecimal subtotal = product.getUnitPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            totalAmount = totalAmount.add(subtotal);
        }

        Order order = Order.builder()
                .customer(customer)
                .orderDate(LocalDateTime.now())
                .totalAmount(totalAmount)
                .status(OrderStatus.PENDING)
                .deliveryAddress(request.getDeliveryAddress())
                .paymentStatus(request.getPaymentMethod() == PaymentMethod.ONLINE ? PaymentStatus.PAID : PaymentStatus.PENDING)
                .paymentMethod(request.getPaymentMethod())
                .upiId(request.getUpiId())
                .build();

        Order savedOrder = orderRepository.save(order);

        List<OrderItem> orderItems = cartItems.stream().map(cartItem -> {
            Product product = cartItem.getProduct();
            product.setAvailableQuantity(product.getAvailableQuantity() - cartItem.getQuantity());
            productRepository.save(product);

            BigDecimal subtotal = product.getUnitPrice().multiply(BigDecimal.valueOf(cartItem.getQuantity()));
            return OrderItem.builder()
                    .order(savedOrder)
                    .product(product)
                    .quantity(cartItem.getQuantity())
                    .unitPrice(product.getUnitPrice())
                    .subtotal(subtotal)
                    .build();
        }).collect(Collectors.toList());

        orderItemRepository.saveAll(orderItems);
        cartRepository.deleteByCustomerId(customer.getId());

        // Send Notification
        try {
            notificationService.sendOrderConfirmation(savedOrder);
        } catch (Exception e) {
            System.err.println("Failed to send notification: " + e.getMessage());
        }

        return mapToResponse(savedOrder, orderItems);
    }

    @Override
    public List<OrderResponse> getOrderHistory(String username) {
        Customer customer = getCustomerByUsername(username);
        return orderRepository.findByCustomerId(customer.getId()).stream()
                .map(order -> mapToResponse(order, orderItemRepository.findByOrderId(order.getId())))
                .collect(Collectors.toList());
    }

    @Override
    public OrderResponse getOrderDetails(Long orderId, String username) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        if (user.getUserType() == UserRole.CUSTOMER) {
            Customer customer = customerRepository.findByUserId(user.getId())
                    .orElseThrow(() -> new RuntimeException("Customer not found"));
            if (!order.getCustomer().getId().equals(customer.getId())) {
                throw new RuntimeException("Unauthorized to view this order");
            }
        }

        return mapToResponse(order, orderItemRepository.findByOrderId(order.getId()));
    }

    @Override
    public List<OrderResponse> getFarmerOrders(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        Farmer farmer = farmerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Farmer profile not found"));

        List<OrderItem> farmerOrderItems = orderItemRepository.findByProductFarmerId(farmer.getId());
        List<Order> farmerOrders = farmerOrderItems.stream()
                .map(OrderItem::getOrder)
                .distinct()
                .collect(Collectors.toList());

        return farmerOrders.stream()
                .map(order -> {
                    List<OrderItem> relevantItems = farmerOrderItems.stream()
                            .filter(item -> item.getOrder().getId().equals(order.getId()))
                            .collect(Collectors.toList());
                    return mapToResponse(order, relevantItems);
                })
                .collect(Collectors.toList());
    }

    @Override
    @Transactional
    public OrderResponse updateOrderStatus(Long orderId, OrderStatus status, String username) {
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new RuntimeException("Order not found"));

        userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));

        order.setStatus(status);
        if (status == OrderStatus.DELIVERED) {
            order.setPaymentStatus(PaymentStatus.PAID);
        }

        Order savedOrder = orderRepository.save(order);
        return mapToResponse(savedOrder, orderItemRepository.findByOrderId(savedOrder.getId()));
    }

    @Override
    public List<OrderResponse> getAllOrders() {
        return orderRepository.findAll().stream()
                .map(order -> mapToResponse(order, orderItemRepository.findByOrderId(order.getId())))
                .collect(Collectors.toList());
    }

    private Customer getCustomerByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return customerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Customer profile not found"));
    }

    private OrderResponse mapToResponse(Order order, List<OrderItem> items) {
        List<OrderItemResponse> itemResponses = items.stream().map(item -> OrderItemResponse.builder()
                .id(item.getId())
                .productId(item.getProduct().getId())
                .productName(item.getProduct().getName())
                .farmerName(item.getProduct().getFarmer().getFarmName())
                .quantity(item.getQuantity())
                .unitPrice(item.getUnitPrice())
                .unitType(item.getProduct().getUnitType())
                .subtotal(item.getSubtotal())
                .build()).collect(Collectors.toList());

        return OrderResponse.builder()
                .id(order.getId())
                .customerId(order.getCustomer().getId())
                .orderDate(order.getOrderDate())
                .totalAmount(order.getTotalAmount())
                .status(order.getStatus())
                .deliveryAddress(order.getDeliveryAddress())
                .paymentStatus(order.getPaymentStatus())
                .paymentMethod(order.getPaymentMethod())
                .upiId(order.getUpiId())
                .items(itemResponses)
                .build();
    }
}
