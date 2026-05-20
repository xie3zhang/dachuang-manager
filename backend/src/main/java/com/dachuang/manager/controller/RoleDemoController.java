package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api")
public class RoleDemoController {

    @GetMapping("/student/dashboard")
    public ApiResponse<Map<String, Object>> studentDashboard() {
        return ApiResponse.success(Map.of("role", "student", "message", "student dashboard"));
    }

    @GetMapping("/teacher/dashboard")
    public ApiResponse<Map<String, Object>> teacherDashboard() {
        return ApiResponse.success(Map.of("role", "teacher", "message", "teacher dashboard"));
    }

    @GetMapping("/admin/dashboard")
    public ApiResponse<Map<String, Object>> adminDashboard() {
        return ApiResponse.success(Map.of("role", "admin", "message", "admin dashboard"));
    }
}

