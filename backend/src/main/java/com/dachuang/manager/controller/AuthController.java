package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.config.JwtTokenProvider;
import com.dachuang.manager.dto.CurrentUserResponse;
import com.dachuang.manager.dto.LoginRequest;
import com.dachuang.manager.dto.LoginResponse;
import com.dachuang.manager.dto.RegisterRequest;
import com.dachuang.manager.service.AuthUserService;
import com.dachuang.manager.service.TokenBlacklistService;
import jakarta.validation.Valid;
import org.springframework.http.HttpHeaders;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.Optional;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthUserService authUserService;
    private final JwtTokenProvider jwtTokenProvider;
    private final TokenBlacklistService tokenBlacklistService;

    public AuthController(AuthUserService authUserService,
                          JwtTokenProvider jwtTokenProvider,
                          TokenBlacklistService tokenBlacklistService) {
        this.authUserService = authUserService;
        this.jwtTokenProvider = jwtTokenProvider;
        this.tokenBlacklistService = tokenBlacklistService;
    }

    @PostMapping("/login")
    public ApiResponse<LoginResponse> login(@Valid @RequestBody LoginRequest request) {
        Optional<AuthUserService.AuthUser> foundUser = authUserService.findByUsername(request.getUsername());
        if (foundUser.isPresent() && (foundUser.get().status() == null || foundUser.get().status() != 1)) {
            return new ApiResponse<>(401, "用户已禁用", null);
        }

        Optional<AuthUserService.AuthUser> authUserOptional = authUserService.authenticate(request.getUsername(), request.getPassword());
        if (authUserOptional.isEmpty()) {
            return new ApiResponse<>(401, "用户名或密码错误", null);
        }

        AuthUserService.AuthUser authUser = authUserOptional.get();
        String token = jwtTokenProvider.generateToken(authUser.username(), authUser.role());
        CurrentUserResponse currentUser = new CurrentUserResponse(authUser.id(), authUser.username(), authUser.role());
        return ApiResponse.success(new LoginResponse(token, "Bearer", currentUser));
    }

    @PostMapping("/register")
    public ApiResponse<CurrentUserResponse> register(@Valid @RequestBody RegisterRequest request) {
        AuthUserService.AuthUser authUser = authUserService.registerStudent(request);
        CurrentUserResponse currentUser = new CurrentUserResponse(authUser.id(), authUser.username(), authUser.role());
        return ApiResponse.success(currentUser);
    }

    @PostMapping("/logout")
    public ApiResponse<Map<String, Object>> logout(@RequestHeader(value = HttpHeaders.AUTHORIZATION, required = false) String authorization) {
        String token = extractToken(authorization);
        if (!token.isEmpty() && jwtTokenProvider.validate(token)) {
            long expiresAt = jwtTokenProvider.getExpiration(token).getTime();
            tokenBlacklistService.blacklist(token, expiresAt);
        }
        SecurityContextHolder.clearContext();
        return ApiResponse.success(Map.of("loggedOut", true));
    }

    @GetMapping("/me")
    public ApiResponse<CurrentUserResponse> me() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || authentication.getName() == null) {
            return new ApiResponse<>(401, "未登录", null);
        }

        Optional<AuthUserService.AuthUser> authUserOptional = authUserService.findByUsername(authentication.getName());
        if (authUserOptional.isEmpty()) {
            return new ApiResponse<>(401, "用户不存在", null);
        }

        AuthUserService.AuthUser authUser = authUserOptional.get();
        CurrentUserResponse currentUser = new CurrentUserResponse(authUser.id(), authUser.username(), authUser.role());
        return ApiResponse.success(currentUser);
    }

    private String extractToken(String authorization) {
        if (authorization == null || !authorization.startsWith("Bearer ")) {
            return "";
        }
        return authorization.substring(7);
    }
}
