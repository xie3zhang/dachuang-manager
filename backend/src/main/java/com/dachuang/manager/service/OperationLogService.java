package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dachuang.manager.dto.OperationLogVO;
import com.dachuang.manager.entity.SysOperationLog;
import com.dachuang.manager.entity.SysUser;
import com.dachuang.manager.mapper.SysOperationLogMapper;
import com.dachuang.manager.mapper.SysUserMapper;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class OperationLogService {

    private final SysOperationLogMapper operationLogMapper;
    private final SysUserMapper sysUserMapper;

    public OperationLogService(SysOperationLogMapper operationLogMapper, SysUserMapper sysUserMapper) {
        this.operationLogMapper = operationLogMapper;
        this.sysUserMapper = sysUserMapper;
    }

    public void logUserManagement(String operatorUsername, String operationType, String requestPath, String requestParam, int resultCode) {
        log("USER_MANAGEMENT", operatorUsername, operationType, requestPath, requestParam, resultCode);
    }

    public void logProjectManagement(String operatorUsername, String operationType, String requestPath, String requestParam, int resultCode) {
        log("PROJECT_MANAGEMENT", operatorUsername, operationType, requestPath, requestParam, resultCode);
    }

    public void log(String moduleName, String operatorUsername, String operationType, String requestPath, String requestParam, int resultCode) {
        SysOperationLog log = new SysOperationLog();
        log.setUserId(findUserId(operatorUsername));
        log.setModuleName(moduleName);
        log.setOperationType(operationType);
        log.setRequestPath(requestPath);
        log.setRequestParam(requestParam);
        log.setResultCode(resultCode);
        log.setCreatedAt(LocalDateTime.now());
        operationLogMapper.insert(log);
    }

    public Map<String, Object> page(long pageNo,
                                    long pageSize,
                                    String moduleName,
                                    String operationType,
                                    String username,
                                    String keyword,
                                    LocalDateTime startTime,
                                    LocalDateTime endTime) {
        LambdaQueryWrapper<SysOperationLog> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(moduleName)) {
            wrapper.like(SysOperationLog::getModuleName, moduleName.trim());
        }
        if (StringUtils.hasText(operationType)) {
            wrapper.like(SysOperationLog::getOperationType, operationType.trim());
        }
        if (StringUtils.hasText(keyword)) {
            String trimmed = keyword.trim();
            wrapper.and(q -> q.like(SysOperationLog::getRequestPath, trimmed)
                    .or().like(SysOperationLog::getRequestParam, trimmed));
        }
        if (startTime != null) {
            wrapper.ge(SysOperationLog::getCreatedAt, startTime);
        }
        if (endTime != null) {
            wrapper.le(SysOperationLog::getCreatedAt, endTime);
        }

        if (StringUtils.hasText(username)) {
            List<SysUser> matchedUsers = sysUserMapper.selectList(new LambdaQueryWrapper<SysUser>()
                    .like(SysUser::getUsername, username.trim()));
            if (matchedUsers.isEmpty()) {
                return Map.of("list", List.of(), "total", 0, "page", pageNo, "size", pageSize);
            }
            wrapper.in(SysOperationLog::getUserId, matchedUsers.stream().map(SysUser::getId).collect(Collectors.toSet()));
        }

        wrapper.orderByDesc(SysOperationLog::getCreatedAt);
        Page<SysOperationLog> page = operationLogMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);
        Set<Long> userIds = page.getRecords().stream()
                .map(SysOperationLog::getUserId)
                .filter(id -> id != null)
                .collect(Collectors.toSet());
        Map<Long, String> usernameMap = mapUsernames(userIds);

        List<OperationLogVO> list = page.getRecords().stream()
                .map(item -> toVO(item, usernameMap))
                .collect(Collectors.toList());
        return Map.of(
                "list", list,
                "total", page.getTotal(),
                "page", page.getCurrent(),
                "size", page.getSize()
        );
    }

    private Long findUserId(String username) {
        if (username == null || username.isBlank()) {
            return null;
        }
        SysUser user = sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, username)
                .last("limit 1"));
        return user == null ? null : user.getId();
    }

    private Map<Long, String> mapUsernames(Set<Long> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            return Map.of();
        }
        List<SysUser> users = sysUserMapper.selectBatchIds(userIds);
        Map<Long, String> map = new HashMap<>();
        for (SysUser user : users) {
            map.put(user.getId(), user.getUsername());
        }
        return map;
    }

    private OperationLogVO toVO(SysOperationLog item, Map<Long, String> usernameMap) {
        OperationLogVO vo = new OperationLogVO();
        vo.setId(item.getId());
        vo.setUserId(item.getUserId());
        vo.setUsername(usernameMap.getOrDefault(item.getUserId(), ""));
        vo.setModuleName(item.getModuleName());
        vo.setOperationType(item.getOperationType());
        vo.setRequestPath(item.getRequestPath());
        vo.setRequestParam(item.getRequestParam());
        vo.setResultCode(item.getResultCode());
        vo.setCreatedAt(item.getCreatedAt());
        return vo;
    }
}
