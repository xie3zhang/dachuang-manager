package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.dto.ProjectFundUsageVO;
import com.dachuang.manager.dto.StudentFundUsageSubmitRequest;
import com.dachuang.manager.entity.BizProject;
import com.dachuang.manager.entity.BizProjectFundUsage;
import com.dachuang.manager.entity.SysUser;
import com.dachuang.manager.mapper.BizProjectFundUsageMapper;
import com.dachuang.manager.mapper.BizProjectMapper;
import com.dachuang.manager.mapper.SysUserMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class FundUsageService {

    private final BizProjectFundUsageMapper fundUsageMapper;
    private final BizProjectMapper projectMapper;
    private final SysUserMapper userMapper;

    public FundUsageService(BizProjectFundUsageMapper fundUsageMapper,
                            BizProjectMapper projectMapper,
                            SysUserMapper userMapper) {
        this.fundUsageMapper = fundUsageMapper;
        this.projectMapper = projectMapper;
        this.userMapper = userMapper;
    }

    @Transactional(rollbackFor = Exception.class)
    public ProjectFundUsageVO submitByStudent(String studentUsername, StudentFundUsageSubmitRequest request) {
        SysUser student = getUserByUsernameOrThrow(studentUsername);
        BizProject project = getStudentProjectOrThrow(request.getProjectId(), student.getId());

        BizProjectFundUsage usage = new BizProjectFundUsage();
        usage.setProjectId(project.getId());
        usage.setUsageType(request.getUsageType().trim().toUpperCase());
        usage.setAmount(request.getAmount());
        usage.setUsageDate(request.getUsageDate());
        usage.setDescription(request.getDescription());
        usage.setVoucherPath(request.getVoucherPath());
        usage.setCreatedAt(LocalDateTime.now());
        usage.setUpdatedAt(LocalDateTime.now());
        fundUsageMapper.insert(usage);
        return toVO(usage, project);
    }

    public Map<String, Object> pageForStudent(String studentUsername, long pageNo, long pageSize, Long projectId, String usageType) {
        SysUser student = getUserByUsernameOrThrow(studentUsername);
        Set<Long> studentProjectIds = projectMapper.selectList(new LambdaQueryWrapper<BizProject>()
                        .eq(BizProject::getLeaderUserId, student.getId()))
                .stream()
                .map(BizProject::getId)
                .collect(Collectors.toSet());
        if (studentProjectIds.isEmpty()) {
            return emptyPage(pageNo, pageSize);
        }
        LambdaQueryWrapper<BizProjectFundUsage> query = new LambdaQueryWrapper<BizProjectFundUsage>()
                .in(BizProjectFundUsage::getProjectId, studentProjectIds);
        if (projectId != null) {
            query.eq(BizProjectFundUsage::getProjectId, projectId);
        }
        if (StringUtils.hasText(usageType)) {
            query.eq(BizProjectFundUsage::getUsageType, usageType.trim().toUpperCase());
        }
        query.orderByDesc(BizProjectFundUsage::getUsageDate).orderByDesc(BizProjectFundUsage::getCreatedAt);
        Page<BizProjectFundUsage> page = fundUsageMapper.selectPage(new Page<>(pageNo, pageSize), query);
        Map<Long, BizProject> projectMap = mapProject(page.getRecords().stream().map(BizProjectFundUsage::getProjectId).collect(Collectors.toSet()));
        List<ProjectFundUsageVO> list = page.getRecords().stream()
                .map(item -> toVO(item, projectMap.get(item.getProjectId())))
                .collect(Collectors.toList());
        return Map.of("list", list, "total", page.getTotal(), "page", page.getCurrent(), "size", page.getSize());
    }

    public Map<String, Object> pageForAdmin(long pageNo, long pageSize, Long projectId, String keyword) {
        LambdaQueryWrapper<BizProjectFundUsage> query = new LambdaQueryWrapper<>();
        if (projectId != null) {
            query.eq(BizProjectFundUsage::getProjectId, projectId);
        }
        if (StringUtils.hasText(keyword)) {
            List<Long> keywordProjectIds = projectMapper.selectList(new LambdaQueryWrapper<BizProject>()
                            .and(w -> w.like(BizProject::getProjectNo, keyword.trim())
                                    .or().like(BizProject::getProjectName, keyword.trim())
                                    .or().like(BizProject::getCollegeName, keyword.trim())))
                    .stream()
                    .map(BizProject::getId)
                    .collect(Collectors.toList());
            if (keywordProjectIds.isEmpty()) {
                return emptyPage(pageNo, pageSize);
            }
            query.in(BizProjectFundUsage::getProjectId, keywordProjectIds);
        }
        query.orderByDesc(BizProjectFundUsage::getUsageDate).orderByDesc(BizProjectFundUsage::getCreatedAt);
        Page<BizProjectFundUsage> page = fundUsageMapper.selectPage(new Page<>(pageNo, pageSize), query);

        Set<Long> projectIds = page.getRecords().stream().map(BizProjectFundUsage::getProjectId).collect(Collectors.toSet());
        Map<Long, BizProject> projectMap = mapProject(projectIds);
        List<ProjectFundUsageVO> list = page.getRecords().stream()
                .map(item -> toVO(item, projectMap.get(item.getProjectId())))
                .collect(Collectors.toList());
        return Map.of("list", list, "total", page.getTotal(), "page", page.getCurrent(), "size", page.getSize());
    }

    private Map<String, Object> emptyPage(long pageNo, long pageSize) {
        return Map.of("list", Collections.emptyList(), "total", 0, "page", pageNo, "size", pageSize);
    }

    private Map<Long, BizProject> mapProject(Set<Long> projectIds) {
        if (projectIds == null || projectIds.isEmpty()) {
            return Map.of();
        }
        List<BizProject> projects = projectMapper.selectBatchIds(projectIds);
        Map<Long, BizProject> map = new HashMap<>();
        for (BizProject project : projects) {
            map.put(project.getId(), project);
        }
        return map;
    }

    private ProjectFundUsageVO toVO(BizProjectFundUsage usage, BizProject project) {
        ProjectFundUsageVO vo = new ProjectFundUsageVO();
        vo.setId(usage.getId());
        vo.setProjectId(usage.getProjectId());
        vo.setUsageType(usage.getUsageType());
        vo.setAmount(usage.getAmount());
        vo.setUsageDate(usage.getUsageDate());
        vo.setDescription(usage.getDescription());
        vo.setVoucherPath(usage.getVoucherPath());
        vo.setCreatedAt(usage.getCreatedAt());
        if (project != null) {
            vo.setProjectNo(project.getProjectNo());
            vo.setProjectName(project.getProjectName());
        }
        return vo;
    }

    private BizProject getStudentProjectOrThrow(Long projectId, Long studentId) {
        BizProject project = projectMapper.selectById(projectId);
        if (project == null) {
            throw new BusinessException("项目不存在");
        }
        if (!studentId.equals(project.getLeaderUserId())) {
            throw new BusinessException("无权操作该项目");
        }
        return project;
    }

    private SysUser getUserByUsernameOrThrow(String username) {
        SysUser user = userMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, username)
                .last("limit 1"));
        if (user == null) {
            throw new BusinessException("用户不存在");
        }
        return user;
    }
}
