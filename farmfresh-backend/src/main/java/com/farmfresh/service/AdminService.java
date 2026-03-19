package com.farmfresh.service;

import com.farmfresh.dto.UserResponse;

import java.util.List;

public interface AdminService {
    List<UserResponse> getAllUsers();

    UserResponse updateUserStatus(Long userId, boolean status);
}
