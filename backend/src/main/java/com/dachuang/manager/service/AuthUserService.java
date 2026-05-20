package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.dto.RegisterRequest;
import com.dachuang.manager.entity.SysUser;
import com.dachuang.manager.mapper.SysUserMapper;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;
import java.time.LocalDateTime;

@Service
public class AuthUserService {

    private final SysUserMapper sysUserMapper;

    public AuthUserService(SysUserMapper sysUserMapper) {
        this.sysUserMapper = sysUserMapper;
    }

    public Optional<AuthUser> authenticate(String username, String password) {
        SysUser user = findByUsernameInternal(username);
        if (user == null || user.getStatus() == null || user.getStatus() != 1) {
            return Optional.empty();
        }
        if (!password.equals(user.getPassword())) {
            return Optional.empty();
        }
        return Optional.of(toAuthUser(user));
    }

    public Optional<AuthUser> findByUsername(String username) {
        SysUser user = findByUsernameInternal(username);
        if (user == null) {
            return Optional.empty();
        }
        return Optional.of(toAuthUser(user));
    }

    public UserDetails toUserDetails(String username) {
        SysUser user = findByUsernameInternal(username);
        if (user == null || user.getStatus() == null || user.getStatus() != 1) {
            throw new org.springframework.security.core.userdetails.UsernameNotFoundException("User not found");
        }
        return User.withUsername(user.getUsername())
                .password("{noop}" + user.getPassword())
                .authorities(List.of(new SimpleGrantedAuthority("ROLE_" + user.getRoleCode().toUpperCase())))
                .build();
    }

    public AuthUser registerStudent(RegisterRequest request) {
        String username = request.getUsername().trim();
        SysUser existed = findByUsernameInternal(username);
        if (existed != null) {
            throw new BusinessException("用户名已存在");
        }

        SysUser user = new SysUser();
        user.setUsername(username);
        user.setPassword(request.getPassword());
        user.setRealName(request.getRealName().trim());
        user.setEmail(normalizeNullable(request.getEmail()));
        user.setPhone(normalizeNullable(request.getPhone()));
        user.setRoleCode("student");
        user.setStatus(1);
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        sysUserMapper.insert(user);
        return toAuthUser(user);
    }

    private String normalizeNullable(String value) {
        if (value == null) {
            return null;
        }
        String trimmed = value.trim();
        return trimmed.isEmpty() ? null : trimmed;
    }

    private SysUser findByUsernameInternal(String username) {
        return sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, username)
                .last("limit 1"));
    }

    private AuthUser toAuthUser(SysUser user) {
        return new AuthUser(user.getId(), user.getUsername(), user.getPassword(), user.getRoleCode(), user.getStatus());
    }

    public record AuthUser(Long id, String username, String password, String role, Integer status) {
        public String authority() {
            return "ROLE_" + role.toUpperCase();
        }
    }
}
