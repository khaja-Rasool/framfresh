package com.farmfresh.service.impl;

import com.farmfresh.dto.CustomerProfileRequest;
import com.farmfresh.dto.CustomerProfileResponse;
import com.farmfresh.entity.Customer;
import com.farmfresh.entity.User;
import com.farmfresh.repository.CustomerRepository;
import com.farmfresh.repository.UserRepository;
import com.farmfresh.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;
    private final UserRepository userRepository;

    @Override
    public CustomerProfileResponse getProfile(String username) {
        return mapToResponse(getCustomerProfileByUsername(username));
    }

    @Override
    public CustomerProfileResponse updateProfile(CustomerProfileRequest request, String username) {
        Customer customer = getCustomerProfileByUsername(username);
        User user = customer.getUser();

        customer.setDeliveryAddress(request.getDeliveryAddress());
        customer.setPreferredPaymentMethod(request.getPreferredPaymentMethod());
        user.setPhone(request.getPhone());

        userRepository.save(user);
        return mapToResponse(customerRepository.save(customer));
    }

    private Customer getCustomerProfileByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return customerRepository.findByUserId(user.getId())
                .orElseThrow(() -> new RuntimeException("Customer profile not found"));
    }

    private CustomerProfileResponse mapToResponse(Customer customer) {
        User user = customer.getUser();
        return CustomerProfileResponse.builder()
                .id(customer.getId())
                .userId(user.getId())
                .deliveryAddress(customer.getDeliveryAddress())
                .preferredPaymentMethod(customer.getPreferredPaymentMethod())
                .username(user.getUsername())
                .email(user.getEmail())
                .phone(user.getPhone())
                .build();
    }
}
