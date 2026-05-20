package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.dto.AdminUserCreateRequest;
import com.dachuang.manager.dto.AdminUserRoleRequest;
import com.dachuang.manager.dto.AdminUserUpdateRequest;
import com.dachuang.manager.dto.AdminUserVO;
import com.dachuang.manager.entity.SysUser;
import com.dachuang.manager.mapper.SysUserMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminUserService {

    private final SysUserMapper sysUserMapper;

    public AdminUserService(SysUserMapper sysUserMapper) {
        this.sysUserMapper = sysUserMapper;
    }

    public Map<String, Object> pageUsers(long pageNo, long pageSize, String keyword, Integer status, String roleCode) {
        LambdaQueryWrapper<SysUser> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            wrapper.and(q -> q.like(SysUser::getUsername, keyword)
                    .or().like(SysUser::getRealName, keyword)
                    .or().like(SysUser::getEmail, keyword)
                    .or().like(SysUser::getPhone, keyword));
        }
        if (status != null) {
            wrapper.eq(SysUser::getStatus, status);
        }
        if (StringUtils.hasText(roleCode)) {
            wrapper.eq(SysUser::getRoleCode, roleCode);
        }
        wrapper.orderByDesc(SysUser::getCreatedAt);

        Page<SysUser> page = sysUserMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);
        List<AdminUserVO> records = page.getRecords().stream().map(this::toVO).collect(Collectors.toList());
        return Map.of(
                "list", records,
                "total", page.getTotal(),
                "page", page.getCurrent(),
                "size", page.getSize()
        );
    }

    @Transactional(rollbackFor = Exception.class)
    public AdminUserVO createUser(AdminUserCreateRequest request) {
        validateUniqueUsername(request.getUsername(), null);
        SysUser user = new SysUser();
        user.setUsername(request.getUsername());
        user.setPassword(request.getPassword());
        user.setRealName(request.getRealName());
        user.setEmail(request.getEmail());
        user.setPhone(request.getPhone());
        user.setRoleCode(request.getRoleCode());
        user.setStatus(request.getStatus() == null ? 1 : request.getStatus());
        user.setCreatedAt(LocalDateTime.now());
        user.setUpdatedAt(LocalDateTime.now());
        sysUserMapper.insert(user);
        return toVO(user);
    }

    @Transactional(rollbackFor = Exception.class)
    public AdminUserVO updateUser(Long id, AdminUserUpdateRequest request) {
        SysUser existing = getByIdOrThrow(id);
        if (StringUtils.hasText(request.getPassword())) {
            existing.setPassword(request.getPassword());
        }
        if (request.getRealName() != null) {
            existing.setRealName(request.getRealName());
        }
        if (request.getEmail() != null) {
            existing.setEmail(request.getEmail());
        }
        if (request.getPhone() != null) {
            existing.setPhone(request.getPhone());
        }
        if (StringUtils.hasText(request.getRoleCode())) {
            existing.setRoleCode(request.getRoleCode());
        }
        if (request.getStatus() != null) {
            existing.setStatus(request.getStatus());
        }
        existing.setUpdatedAt(LocalDateTime.now());
        sysUserMapper.updateById(existing);
        return toVO(existing);
    }

    @Transactional(rollbackFor = Exception.class)
    public void deleteUser(Long id) {
        SysUser existing = getByIdOrThrow(id);
        if ("admin".equals(existing.getRoleCode()) && "admin1".equals(existing.getUsername())) {
            throw new BusinessException("默认管理员账号不可删除");
        }
        sysUserMapper.deleteById(id);
    }

    @Transactional(rollbackFor = Exception.class)
    public AdminUserVO assignRole(Long id, AdminUserRoleRequest request) {
        SysUser existing = getByIdOrThrow(id);
        existing.setRoleCode(request.getRoleCode());
        existing.setUpdatedAt(LocalDateTime.now());
        sysUserMapper.updateById(existing);
        return toVO(existing);
    }

    private void validateUniqueUsername(String username, Long ignoreId) {
        LambdaQueryWrapper<SysUser> query = new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, username);
        if (ignoreId != null) {
            query.ne(SysUser::getId, ignoreId);
        }
        Long count = sysUserMapper.selectCount(query);
        if (count != null && count > 0) {
            throw new BusinessException("用户名已存在");
        }
    }

    private SysUser getByIdOrThrow(Long id) {
        SysUser existing = sysUserMapper.selectById(id);
        if (existing == null) {
            throw new BusinessException("用户不存在");
        }
        return existing;
    }

    private AdminUserVO toVO(SysUser user) {
        AdminUserVO vo = new AdminUserVO();
        vo.setId(user.getId());
        vo.setUsername(user.getUsername());
        vo.setRealName(user.getRealName());
        vo.setEmail(user.getEmail());
        vo.setPhone(user.getPhone());
        vo.setRoleCode(user.getRoleCode());
        vo.setStatus(user.getStatus());
        vo.setCreatedAt(user.getCreatedAt());
        vo.setUpdatedAt(user.getUpdatedAt());
        return vo;
    }
}

