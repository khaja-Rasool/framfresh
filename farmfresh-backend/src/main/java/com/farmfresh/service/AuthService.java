package com.farmfresh.service;

import com.farmfresh.dto.AuthRequest;
import com.farmfresh.dto.AuthResponse;
import com.farmfresh.dto.RegisterRequest;

public interface AuthService {
    AuthResponse login(AuthRequest request);

    void register(RegisterRequest request);
}
