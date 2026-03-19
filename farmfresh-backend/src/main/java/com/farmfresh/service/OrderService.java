package com.farmfresh.service;

import com.farmfresh.dto.OrderRequest;
import com.farmfresh.dto.OrderResponse;
import com.farmfresh.entity.OrderStatus;

import java.util.List;

public interface OrderService {
    OrderResponse placeOrder(OrderRequest request, String username);

    List<OrderResponse> getOrderHistory(String username);

    OrderResponse getOrderDetails(Long orderId, String username);

    List<OrderResponse> getFarmerOrders(String username);

    OrderResponse updateOrderStatus(Long orderId, OrderStatus status, String username);

    List<OrderResponse> getAllOrders();
}
