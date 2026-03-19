package com.farmfresh.service.impl;

import com.farmfresh.dto.AuthRequest;
import com.farmfresh.dto.AuthResponse;
import com.farmfresh.dto.RegisterRequest;
import com.farmfresh.entity.Customer;
import com.farmfresh.entity.Farmer;
import com.farmfresh.entity.User;
import com.farmfresh.entity.UserRole;
import com.farmfresh.repository.CustomerRepository;
import com.farmfresh.repository.FarmerRepository;
import com.farmfresh.repository.UserRepository;
import com.farmfresh.security.JwtUtil;
import com.farmfresh.security.UserDetailsImpl;
import com.farmfresh.service.AuthService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthServiceImpl implements AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final FarmerRepository farmerRepository;
    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    @Override
    public AuthResponse login(AuthRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername(), request.getPassword()));

        SecurityContextHolder.getContext().setAuthentication(authentication);
        String jwt = jwtUtil.generateJwtToken(authentication);

        UserDetailsImpl userDetails = (UserDetailsImpl) authentication.getPrincipal();
        User user = userRepository.findByUsername(userDetails.getUsername())
                .orElseThrow(() -> new RuntimeException("Error: User is not found."));

        return AuthResponse.builder()
                .token(jwt)
                .id(userDetails.getId())
                .username(userDetails.getUsername())
                .email(userDetails.getEmail())
                .userType(user.getUserType())
                .build();
    }

    @Override
    @Transactional
    public void register(RegisterRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Error: Username is already taken!");
        }

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Error: Email is already in use!");
        }

        // Create new user's account
        User user = User.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .userType(request.getUserType())
                .phone(request.getPhone())
                .isActive(true)
                .build();

        user = userRepository.save(user);

        if (request.getUserType() == UserRole.FARMER) {
            Farmer farmer = Farmer.builder()
                    .user(user)
                    .farmName(request.getFarmName())
                    .location(request.getLocation())
                    .verificationStatus("PENDING")
                    .build();
            farmerRepository.save(farmer);
        } else if (request.getUserType() == UserRole.CUSTOMER) {
            Customer customer = Customer.builder()
                    .user(user)
                    .deliveryAddress(request.getDeliveryAddress())
                    .build();
            customerRepository.save(customer);
        }
    }
}
