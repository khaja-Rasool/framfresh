package com.farmfresh.service;

import com.farmfresh.dto.CategoryRequest;
import com.farmfresh.dto.CategoryResponse;

import java.util.List;

public interface CategoryService {
    CategoryResponse addCategory(CategoryRequest request);

    CategoryResponse updateCategory(Long id, CategoryRequest request);

    void deleteCategory(Long id);

    List<CategoryResponse> getAllCategories();
}
