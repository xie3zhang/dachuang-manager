package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.common.ProjectStatus;
import com.dachuang.manager.dto.ProjectAchievementVO;
import com.dachuang.manager.dto.ProjectClosureVO;
import com.dachuang.manager.dto.StudentAchievementSubmitRequest;
import com.dachuang.manager.dto.StudentClosureSubmitRequest;
import com.dachuang.manager.entity.BizProject;
import com.dachuang.manager.entity.BizProjectAchievement;
import com.dachuang.manager.entity.BizProjectClosure;
import com.dachuang.manager.entity.SysUser;
import com.dachuang.manager.mapper.BizProjectAchievementMapper;
import com.dachuang.manager.mapper.BizProjectClosureMapper;
import com.dachuang.manager.mapper.BizProjectMapper;
import com.dachuang.manager.mapper.SysUserMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ClosureService {

    private final BizProjectMapper projectMapper;
    private final BizProjectClosureMapper projectClosureMapper;
    private final BizProjectAchievementMapper projectAchievementMapper;
    private final SysUserMapper sysUserMapper;
    private final WorkflowWindowService workflowWindowService;
    private final MessageService messageService;

    public ClosureService(BizProjectMapper projectMapper,
                          BizProjectClosureMapper projectClosureMapper,
                          BizProjectAchievementMapper projectAchievementMapper,
                          SysUserMapper sysUserMapper,
                          WorkflowWindowService workflowWindowService,
                          MessageService messageService) {
        this.projectMapper = projectMapper;
        this.projectClosureMapper = projectClosureMapper;
        this.projectAchievementMapper = projectAchievementMapper;
        this.sysUserMapper = sysUserMapper;
        this.workflowWindowService = workflowWindowService;
        this.messageService = messageService;
    }

    @Transactional(rollbackFor = Exception.class)
    public ProjectClosureVO submitClosure(String studentUsername, StudentClosureSubmitRequest request) {
        workflowWindowService.ensureNodeOpen(WorkflowWindowService.CLOSURE_SUBMIT_NODE, "结题提交");

        SysUser student = getUserByUsernameOrThrow(studentUsername);
        BizProject project = getStudentProjectOrThrow(request.getProjectId(), student.getId());
        if (!ProjectStatus.APPROVED.equals(project.getStatusCode()) && !ProjectStatus.CLOSED.equals(project.getStatusCode())) {
            throw new BusinessException("仅已通过项目可提交结题");
        }

        BizProjectClosure closure = projectClosureMapper.selectOne(new LambdaQueryWrapper<BizProjectClosure>()
                .eq(BizProjectClosure::getProjectId, project.getId())
                .last("limit 1"));
        if (closure != null && "APPROVED".equals(closure.getReviewStatus()) && ProjectStatus.CLOSED.equals(project.getStatusCode())) {
            throw new BusinessException("该项目已结题通过，无需重复提交");
        }
        if (closure == null) {
            closure = new BizProjectClosure();
            closure.setProjectId(project.getId());
            closure.setFinalScore(BigDecimal.ZERO);
            closure.setCreatedAt(LocalDateTime.now());
        }
        closure.setSummary(request.getSummary());
        closure.setReviewStatus("PENDING");
        closure.setUpdatedAt(LocalDateTime.now());

        if (closure.getId() == null) {
            projectClosureMapper.insert(closure);
        } else {
            projectClosureMapper.updateById(closure);
        }
        if (project.getExpertUserId() != null) {
            messageService.sendMessage(
                    student.getId(),
                    project.getExpertUserId(),
                    project.getId(),
                    "CLOSURE_SUBMITTED",
                    "学生" + student.getUsername() + "提交了项目[" + project.getProjectNo() + "]结题报告"
            );
        }
        return toClosureVO(closure, project);
    }

    @Transactional(rollbackFor = Exception.class)
    public ProjectAchievementVO submitAchievement(String studentUsername, StudentAchievementSubmitRequest request) {
        workflowWindowService.ensureNodeOpen(WorkflowWindowService.CLOSURE_SUBMIT_NODE, "成果提交");

        SysUser student = getUserByUsernameOrThrow(studentUsername);
        BizProject project = getStudentProjectOrThrow(request.getProjectId(), student.getId());
        if (!ProjectStatus.APPROVED.equals(project.getStatusCode()) && !ProjectStatus.CLOSED.equals(project.getStatusCode())) {
            throw new BusinessException("仅已通过项目可上传成果");
        }

        BizProjectAchievement achievement = new BizProjectAchievement();
        achievement.setProjectId(project.getId());
        achievement.setAchievementType(request.getAchievementType().trim().toUpperCase());
        achievement.setTitle(request.getTitle());
        achievement.setDescription(request.getDescription());
        achievement.setFilePath(request.getFilePath());
        achievement.setCreatedAt(LocalDateTime.now());
        achievement.setUpdatedAt(LocalDateTime.now());
        projectAchievementMapper.insert(achievement);
        return toAchievementVO(achievement, project);
    }

    public Map<String, Object> pageClosure(String studentUsername, long pageNo, long pageSize, Long projectId) {
        SysUser student = getUserByUsernameOrThrow(studentUsername);
        Set<Long> projectIds = listStudentProjectIds(student.getId(), projectId);
        if (projectIds.isEmpty()) {
            return emptyPage(pageNo, pageSize);
        }
        LambdaQueryWrapper<BizProjectClosure> wrapper = new LambdaQueryWrapper<BizProjectClosure>()
                .in(BizProjectClosure::getProjectId, projectIds)
                .orderByDesc(BizProjectClosure::getCreatedAt);
        Page<BizProjectClosure> page = projectClosureMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);
        Map<Long, BizProject> projectMap = mapProjects(page.getRecords().stream().map(BizProjectClosure::getProjectId).collect(Collectors.toSet()));
        List<ProjectClosureVO> list = page.getRecords().stream()
                .map(item -> toClosureVO(item, projectMap.get(item.getProjectId())))
                .collect(Collectors.toList());
        return Map.of("list", list, "total", page.getTotal(), "page", page.getCurrent(), "size", page.getSize());
    }

    public Map<String, Object> pageAchievement(String studentUsername, long pageNo, long pageSize, Long projectId, String achievementType) {
        SysUser student = getUserByUsernameOrThrow(studentUsername);
        Set<Long> projectIds = listStudentProjectIds(student.getId(), projectId);
        if (projectIds.isEmpty()) {
            return emptyPage(pageNo, pageSize);
        }
        LambdaQueryWrapper<BizProjectAchievement> wrapper = new LambdaQueryWrapper<BizProjectAchievement>()
                .in(BizProjectAchievement::getProjectId, projectIds);
        if (StringUtils.hasText(achievementType)) {
            wrapper.eq(BizProjectAchievement::getAchievementType, achievementType.trim().toUpperCase());
        }
        wrapper.orderByDesc(BizProjectAchievement::getCreatedAt);
        Page<BizProjectAchievement> page = projectAchievementMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);
        Map<Long, BizProject> projectMap = mapProjects(page.getRecords().stream().map(BizProjectAchievement::getProjectId).collect(Collectors.toSet()));
        List<ProjectAchievementVO> list = page.getRecords().stream()
                .map(item -> toAchievementVO(item, projectMap.get(item.getProjectId())))
                .collect(Collectors.toList());
        return Map.of("list", list, "total", page.getTotal(), "page", page.getCurrent(), "size", page.getSize());
    }

    private SysUser getUserByUsernameOrThrow(String username) {
        SysUser user = sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, username)
                .last("limit 1"));
        if (user == null) {
            throw new BusinessException("用户不存在");
        }
        return user;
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

    private Set<Long> listStudentProjectIds(Long studentId, Long projectId) {
        LambdaQueryWrapper<BizProject> wrapper = new LambdaQueryWrapper<BizProject>()
                .eq(BizProject::getLeaderUserId, studentId);
        if (projectId != null) {
            wrapper.eq(BizProject::getId, projectId);
        }
        return projectMapper.selectList(wrapper).stream().map(BizProject::getId).collect(Collectors.toSet());
    }

    private Map<Long, BizProject> mapProjects(Set<Long> projectIds) {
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

    private ProjectClosureVO toClosureVO(BizProjectClosure closure, BizProject project) {
        ProjectClosureVO vo = new ProjectClosureVO();
        vo.setId(closure.getId());
        vo.setProjectId(closure.getProjectId());
        vo.setSummary(closure.getSummary());
        vo.setFinalScore(closure.getFinalScore());
        vo.setReviewStatus(closure.getReviewStatus());
        vo.setCreatedAt(closure.getCreatedAt());
        if (project != null) {
            vo.setProjectNo(project.getProjectNo());
            vo.setProjectName(project.getProjectName());
        }
        return vo;
    }

    private ProjectAchievementVO toAchievementVO(BizProjectAchievement achievement, BizProject project) {
        ProjectAchievementVO vo = new ProjectAchievementVO();
        vo.setId(achievement.getId());
        vo.setProjectId(achievement.getProjectId());
        vo.setAchievementType(achievement.getAchievementType());
        vo.setTitle(achievement.getTitle());
        vo.setDescription(achievement.getDescription());
        vo.setFilePath(achievement.getFilePath());
        vo.setCreatedAt(achievement.getCreatedAt());
        if (project != null) {
            vo.setProjectNo(project.getProjectNo());
            vo.setProjectName(project.getProjectName());
        }
        return vo;
    }

    private Map<String, Object> emptyPage(long pageNo, long pageSize) {
        return Map.of("list", new ArrayList<>(), "total", 0, "page", pageNo, "size", pageSize);
    }
}
