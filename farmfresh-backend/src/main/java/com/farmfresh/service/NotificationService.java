package com.farmfresh.service;

import com.farmfresh.entity.Order;

public interface NotificationService {
    void sendOrderConfirmation(Order order);
}
