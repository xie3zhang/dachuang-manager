package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.AdminUserCreateRequest;
import com.dachuang.manager.dto.AdminUserRoleRequest;
import com.dachuang.manager.dto.AdminUserUpdateRequest;
import com.dachuang.manager.dto.AdminUserVO;
import com.dachuang.manager.service.AdminUserService;
import com.dachuang.manager.service.OperationLogService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/user")
public class AdminUserController {

    private final AdminUserService adminUserService;
    private final OperationLogService operationLogService;

    public AdminUserController(AdminUserService adminUserService, OperationLogService operationLogService) {
        this.adminUserService = adminUserService;
        this.operationLogService = operationLogService;
    }

    @GetMapping("/page")
    public ApiResponse<Map<String, Object>> page(@RequestParam(defaultValue = "1") long page,
                                                 @RequestParam(defaultValue = "10") long size,
                                                 @RequestParam(required = false) String keyword,
                                                 @RequestParam(required = false) Integer status,
                                                 @RequestParam(required = false) String roleCode) {
        return ApiResponse.success(adminUserService.pageUsers(page, size, keyword, status, roleCode));
    }

    @PostMapping
    public ApiResponse<AdminUserVO> create(@Valid @RequestBody AdminUserCreateRequest request,
                                           Authentication authentication,
                                           HttpServletRequest servletRequest) {
        AdminUserVO user = adminUserService.createUser(request);
        operationLogService.logUserManagement(
                getOperator(authentication),
                "CREATE_USER",
                servletRequest.getRequestURI(),
                "username=" + request.getUsername() + ",role=" + request.getRoleCode(),
                200
        );
        return ApiResponse.success(user);
    }

    @PutMapping("/{id}")
    public ApiResponse<AdminUserVO> update(@PathVariable Long id,
                                           @Valid @RequestBody AdminUserUpdateRequest request,
                                           Authentication authentication,
                                           HttpServletRequest servletRequest) {
        AdminUserVO user = adminUserService.updateUser(id, request);
        operationLogService.logUserManagement(
                getOperator(authentication),
                "UPDATE_USER",
                servletRequest.getRequestURI(),
                "userId=" + id,
                200
        );
        return ApiResponse.success(user);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id,
                                    Authentication authentication,
                                    HttpServletRequest servletRequest) {
        adminUserService.deleteUser(id);
        operationLogService.logUserManagement(
                getOperator(authentication),
                "DELETE_USER",
                servletRequest.getRequestURI(),
                "userId=" + id,
                200
        );
        return ApiResponse.success();
    }

    @PutMapping("/{id}/role")
    public ApiResponse<AdminUserVO> assignRole(@PathVariable Long id,
                                               @Valid @RequestBody AdminUserRoleRequest request,
                                               Authentication authentication,
                                               HttpServletRequest servletRequest) {
        AdminUserVO user = adminUserService.assignRole(id, request);
        operationLogService.logUserManagement(
                getOperator(authentication),
                "ASSIGN_ROLE",
                servletRequest.getRequestURI(),
                "userId=" + id + ",role=" + request.getRoleCode(),
                200
        );
        return ApiResponse.success(user);
    }

    private String getOperator(Authentication authentication) {
        return authentication == null ? "" : authentication.getName();
    }
}

