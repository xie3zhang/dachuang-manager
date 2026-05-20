package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.common.ProjectStatus;
import com.dachuang.manager.dto.AdminAssignExpertRequest;
import com.dachuang.manager.dto.AdminProjectStatusRequest;
import com.dachuang.manager.dto.ProjectApplyRequest;
import com.dachuang.manager.dto.ProjectDetailVO;
import com.dachuang.manager.dto.ProjectListItemVO;
import com.dachuang.manager.dto.ProjectOptionVO;
import com.dachuang.manager.dto.ProjectStatusLogVO;
import com.dachuang.manager.entity.BizProject;
import com.dachuang.manager.entity.BizProjectApply;
import com.dachuang.manager.entity.BizProjectStatusLog;
import com.dachuang.manager.entity.SysUser;
import com.dachuang.manager.mapper.BizProjectApplyMapper;
import com.dachuang.manager.mapper.BizProjectMapper;
import com.dachuang.manager.mapper.BizProjectStatusLogMapper;
import com.dachuang.manager.mapper.SysUserMapper;
import org.apache.poi.xwpf.usermodel.ParagraphAlignment;
import org.apache.poi.xwpf.usermodel.XWPFDocument;
import org.apache.poi.xwpf.usermodel.XWPFParagraph;
import org.apache.poi.xwpf.usermodel.XWPFRun;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ProjectService {

    private final BizProjectMapper projectMapper;
    private final BizProjectApplyMapper projectApplyMapper;
    private final BizProjectStatusLogMapper projectStatusLogMapper;
    private final SysUserMapper sysUserMapper;
    private final WorkflowWindowService workflowWindowService;

    public ProjectService(BizProjectMapper projectMapper,
                          BizProjectApplyMapper projectApplyMapper,
                          BizProjectStatusLogMapper projectStatusLogMapper,
                          SysUserMapper sysUserMapper,
                          WorkflowWindowService workflowWindowService) {
        this.projectMapper = projectMapper;
        this.projectApplyMapper = projectApplyMapper;
        this.projectStatusLogMapper = projectStatusLogMapper;
        this.sysUserMapper = sysUserMapper;
        this.workflowWindowService = workflowWindowService;
    }

    @Transactional(rollbackFor = Exception.class)
    public ProjectListItemVO createByStudent(String username, ProjectApplyRequest request) {
        workflowWindowService.ensureProjectApplyOpen();
        validateProjectDate(request);

        SysUser leader = getUserByUsernameOrThrow(username);
        BizProject project = new BizProject();
        project.setProjectNo(generateProjectNo());
        project.setProjectName(request.getProjectName());
        project.setLevelCode(request.getLevelCode());
        project.setDisciplineCode(request.getDisciplineCode());
        project.setLeaderUserId(leader.getId());
        project.setCollegeName(request.getCollegeName());
        project.setStartDate(request.getStartDate());
        project.setEndDate(request.getEndDate());
        project.setBudget(request.getBudget());
        project.setStatusCode(ProjectStatus.SUBMITTED);
        project.setCurrentStage(ProjectStatus.SUBMITTED);
        project.setCreatedAt(LocalDateTime.now());
        project.setUpdatedAt(LocalDateTime.now());
        projectMapper.insert(project);

        BizProjectApply apply = new BizProjectApply();
        apply.setProjectId(project.getId());
        apply.setApplyContent(request.getApplyContent());
        apply.setInnovationPoint(request.getInnovationPoint());
        apply.setExpectedResult(request.getExpectedResult());
        apply.setFilePath(request.getFilePath());
        apply.setSubmitStatus(1);
        apply.setCreatedAt(LocalDateTime.now());
        apply.setUpdatedAt(LocalDateTime.now());
        projectApplyMapper.insert(apply);

        writeStatusLog(project.getId(), null, ProjectStatus.SUBMITTED, leader.getId(), "学生提交申报");
        return toListItem(project, mapUsernames(Set.of(leader.getId())));
    }

    @Transactional(rollbackFor = Exception.class)
    public ProjectListItemVO updateByStudent(String username, Long projectId, ProjectApplyRequest request) {
        workflowWindowService.ensureProjectApplyOpen();
        validateProjectDate(request);

        SysUser leader = getUserByUsernameOrThrow(username);
        BizProject project = getProjectOwnedByStudent(projectId, leader.getId());
        if (!Objects.equals(project.getStatusCode(), ProjectStatus.SUBMITTED)) {
            throw new BusinessException("当前状态不允许编辑申报");
        }

        project.setProjectName(request.getProjectName());
        project.setLevelCode(request.getLevelCode());
        project.setDisciplineCode(request.getDisciplineCode());
        project.setCollegeName(request.getCollegeName());
        project.setStartDate(request.getStartDate());
        project.setEndDate(request.getEndDate());
        project.setBudget(request.getBudget());
        project.setUpdatedAt(LocalDateTime.now());
        projectMapper.updateById(project);

        BizProjectApply apply = projectApplyMapper.selectOne(new LambdaQueryWrapper<BizProjectApply>()
                .eq(BizProjectApply::getProjectId, projectId)
                .last("limit 1"));
        if (apply == null) {
            apply = new BizProjectApply();
            apply.setProjectId(projectId);
            apply.setSubmitStatus(1);
            apply.setCreatedAt(LocalDateTime.now());
        }
        apply.setApplyContent(request.getApplyContent());
        apply.setInnovationPoint(request.getInnovationPoint());
        apply.setExpectedResult(request.getExpectedResult());
        apply.setFilePath(request.getFilePath());
        apply.setUpdatedAt(LocalDateTime.now());

        if (apply.getId() == null) {
            projectApplyMapper.insert(apply);
        } else {
            projectApplyMapper.updateById(apply);
        }
        return toListItem(project, mapUsernames(buildUserIdSet(project.getLeaderUserId(), project.getExpertUserId())));
    }

    public Map<String, Object> pageForStudent(String username, long pageNo, long pageSize, String keyword, String statusCode) {
        SysUser user = getUserByUsernameOrThrow(username);
        LambdaQueryWrapper<BizProject> wrapper = new LambdaQueryWrapper<BizProject>()
                .eq(BizProject::getLeaderUserId, user.getId());
        if (StringUtils.hasText(keyword)) {
            wrapper.and(q -> q.like(BizProject::getProjectNo, keyword)
                    .or().like(BizProject::getProjectName, keyword)
                    .or().like(BizProject::getCollegeName, keyword));
        }
        if (StringUtils.hasText(statusCode)) {
            wrapper.eq(BizProject::getStatusCode, statusCode);
        }
        wrapper.orderByDesc(BizProject::getCreatedAt);
        Page<BizProject> page = projectMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);

        Set<Long> userIds = page.getRecords().stream()
                .flatMap(p -> buildUserIdSet(p.getLeaderUserId(), p.getExpertUserId()).stream())
                .collect(Collectors.toSet());
        Map<Long, String> usernameMap = mapUsernames(userIds);
        List<ProjectListItemVO> list = page.getRecords().stream()
                .map(item -> toListItem(item, usernameMap))
                .collect(Collectors.toList());
        return Map.of(
                "list", list,
                "total", page.getTotal(),
                "page", page.getCurrent(),
                "size", page.getSize()
        );
    }

    public Map<String, Object> pageForAdmin(long pageNo, long pageSize, String keyword, String statusCode) {
        LambdaQueryWrapper<BizProject> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(keyword)) {
            wrapper.and(q -> q.like(BizProject::getProjectNo, keyword)
                    .or().like(BizProject::getProjectName, keyword)
                    .or().like(BizProject::getCollegeName, keyword));
        }
        if (StringUtils.hasText(statusCode)) {
            wrapper.eq(BizProject::getStatusCode, statusCode);
        }
        wrapper.orderByDesc(BizProject::getCreatedAt);
        Page<BizProject> page = projectMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);

        Set<Long> userIds = page.getRecords().stream()
                .flatMap(p -> buildUserIdSet(p.getLeaderUserId(), p.getExpertUserId()).stream())
                .collect(Collectors.toSet());
        Map<Long, String> usernameMap = mapUsernames(userIds);
        List<ProjectListItemVO> list = page.getRecords().stream()
                .map(item -> toListItem(item, usernameMap))
                .collect(Collectors.toList());
        return Map.of(
                "list", list,
                "total", page.getTotal(),
                "page", page.getCurrent(),
                "size", page.getSize()
        );
    }

    public List<ProjectOptionVO> optionsForStudent(String username) {
        SysUser user = getUserByUsernameOrThrow(username);
        List<BizProject> projects = projectMapper.selectList(new LambdaQueryWrapper<BizProject>()
                .eq(BizProject::getLeaderUserId, user.getId())
                .orderByDesc(BizProject::getCreatedAt));
        return projects.stream().map(this::toOption).collect(Collectors.toList());
    }

    public List<ProjectOptionVO> optionsForTeacher(String username) {
        SysUser user = getUserByUsernameOrThrow(username);
        List<BizProject> projects = projectMapper.selectList(new LambdaQueryWrapper<BizProject>()
                .eq(BizProject::getExpertUserId, user.getId())
                .orderByDesc(BizProject::getCreatedAt));
        return projects.stream().map(this::toOption).collect(Collectors.toList());
    }

    public ProjectDetailVO detailForStudent(String username, Long projectId) {
        SysUser user = getUserByUsernameOrThrow(username);
        BizProject project = getProjectOwnedByStudent(projectId, user.getId());
        return buildProjectDetail(project);
    }

    public ProjectDetailVO detailForAdmin(Long projectId) {
        BizProject project = getProjectByIdOrThrow(projectId);
        return buildProjectDetail(project);
    }

    public byte[] exportApplyWordForStudent(String username, Long projectId) {
        SysUser user = getUserByUsernameOrThrow(username);
        BizProject project = getProjectOwnedByStudent(projectId, user.getId());
        return buildApplyWord(project);
    }

    public byte[] exportApplyWordForAdmin(Long projectId) {
        BizProject project = getProjectByIdOrThrow(projectId);
        return buildApplyWord(project);
    }

    @Transactional(rollbackFor = Exception.class)
    public ProjectListItemVO assignExpert(String operatorUsername, Long projectId, AdminAssignExpertRequest request) {
        BizProject project = getProjectByIdOrThrow(projectId);
        SysUser expertUser = sysUserMapper.selectById(request.getExpertUserId());
        if (expertUser == null) {
            throw new BusinessException("专家用户不存在");
        }
        if (!"teacher".equals(expertUser.getRoleCode())) {
            throw new BusinessException("仅支持分配教师角色为专家");
        }
        project.setExpertUserId(request.getExpertUserId());
        project.setUpdatedAt(LocalDateTime.now());
        projectMapper.updateById(project);

        return toListItem(project, mapUsernames(buildUserIdSet(project.getLeaderUserId(), project.getExpertUserId())));
    }

    @Transactional(rollbackFor = Exception.class)
    public ProjectListItemVO updateStatus(String operatorUsername, Long projectId, AdminProjectStatusRequest request) {
        BizProject project = getProjectByIdOrThrow(projectId);
        if (!ProjectStatus.isValid(request.getStatusCode())) {
            throw new BusinessException("目标状态非法");
        }
        String currentStatus = project.getStatusCode();
        int currentRank = ProjectStatus.rank(currentStatus);
        int targetRank = ProjectStatus.rank(request.getStatusCode());
        if (targetRank <= currentRank) {
            throw new BusinessException("状态流转不可逆，禁止回退或重复提交");
        }

        SysUser operator = getUserByUsernameOrThrow(operatorUsername);
        project.setStatusCode(request.getStatusCode());
        project.setCurrentStage(request.getStatusCode());
        project.setUpdatedAt(LocalDateTime.now());
        projectMapper.updateById(project);

        writeStatusLog(project.getId(), currentStatus, request.getStatusCode(), operator.getId(), request.getRemark());
        return toListItem(project, mapUsernames(buildUserIdSet(project.getLeaderUserId(), project.getExpertUserId())));
    }

    private void writeStatusLog(Long projectId, String fromStatus, String toStatus, Long operatorUserId, String remark) {
        BizProjectStatusLog statusLog = new BizProjectStatusLog();
        statusLog.setProjectId(projectId);
        statusLog.setFromStatus(fromStatus);
        statusLog.setToStatus(toStatus);
        statusLog.setOperatorUserId(operatorUserId);
        statusLog.setRemark(remark);
        statusLog.setCreatedAt(LocalDateTime.now());
        projectStatusLogMapper.insert(statusLog);
    }

    private BizProject getProjectByIdOrThrow(Long projectId) {
        BizProject project = projectMapper.selectById(projectId);
        if (project == null) {
            throw new BusinessException("项目不存在");
        }
        return project;
    }

    private BizProject getProjectOwnedByStudent(Long projectId, Long userId) {
        BizProject project = getProjectByIdOrThrow(projectId);
        if (!Objects.equals(project.getLeaderUserId(), userId)) {
            throw new BusinessException("无权操作该项目");
        }
        return project;
    }

    private ProjectDetailVO buildProjectDetail(BizProject project) {
        BizProjectApply apply = projectApplyMapper.selectOne(new LambdaQueryWrapper<BizProjectApply>()
                .eq(BizProjectApply::getProjectId, project.getId())
                .last("limit 1"));
        List<BizProjectStatusLog> logs = projectStatusLogMapper.selectList(new LambdaQueryWrapper<BizProjectStatusLog>()
                .eq(BizProjectStatusLog::getProjectId, project.getId())
                .orderByDesc(BizProjectStatusLog::getCreatedAt));

        Set<Long> userIds = new java.util.HashSet<>();
        userIds.add(project.getLeaderUserId());
        if (project.getExpertUserId() != null) {
            userIds.add(project.getExpertUserId());
        }
        for (BizProjectStatusLog item : logs) {
            if (item.getOperatorUserId() != null) {
                userIds.add(item.getOperatorUserId());
            }
        }
        Map<Long, String> usernameMap = mapUsernames(userIds);

        ProjectDetailVO detail = new ProjectDetailVO();
        detail.setProject(toListItem(project, usernameMap));
        if (apply != null) {
            detail.setApplyContent(apply.getApplyContent());
            detail.setInnovationPoint(apply.getInnovationPoint());
            detail.setExpectedResult(apply.getExpectedResult());
            detail.setFilePath(apply.getFilePath());
        }
        detail.setStatusLogs(toStatusLogVO(logs, usernameMap));
        return detail;
    }

    private List<ProjectStatusLogVO> toStatusLogVO(List<BizProjectStatusLog> logs, Map<Long, String> usernameMap) {
        if (logs == null || logs.isEmpty()) {
            return Collections.emptyList();
        }
        List<ProjectStatusLogVO> items = new ArrayList<>();
        for (BizProjectStatusLog log : logs) {
            ProjectStatusLogVO vo = new ProjectStatusLogVO();
            vo.setId(log.getId());
            vo.setFromStatus(log.getFromStatus());
            vo.setToStatus(log.getToStatus());
            vo.setOperatorUserId(log.getOperatorUserId());
            vo.setOperatorUsername(usernameMap.getOrDefault(log.getOperatorUserId(), ""));
            vo.setRemark(log.getRemark());
            vo.setCreatedAt(log.getCreatedAt());
            items.add(vo);
        }
        return items;
    }

    private ProjectListItemVO toListItem(BizProject project, Map<Long, String> usernameMap) {
        ProjectListItemVO vo = new ProjectListItemVO();
        vo.setId(project.getId());
        vo.setProjectNo(project.getProjectNo());
        vo.setProjectName(project.getProjectName());
        vo.setLevelCode(project.getLevelCode());
        vo.setDisciplineCode(project.getDisciplineCode());
        vo.setCollegeName(project.getCollegeName());
        vo.setStartDate(project.getStartDate());
        vo.setEndDate(project.getEndDate());
        vo.setBudget(project.getBudget());
        vo.setStatusCode(project.getStatusCode());
        vo.setLeaderUserId(project.getLeaderUserId());
        vo.setLeaderUsername(usernameMap.getOrDefault(project.getLeaderUserId(), ""));
        vo.setExpertUserId(project.getExpertUserId());
        vo.setExpertUsername(usernameMap.getOrDefault(project.getExpertUserId(), ""));
        vo.setCreatedAt(project.getCreatedAt());
        vo.setUpdatedAt(project.getUpdatedAt());
        return vo;
    }

    private Map<Long, String> mapUsernames(Set<Long> userIds) {
        if (userIds == null || userIds.isEmpty()) {
            return Collections.emptyMap();
        }
        List<SysUser> users = sysUserMapper.selectBatchIds(userIds);
        Map<Long, String> map = new HashMap<>();
        for (SysUser user : users) {
            map.put(user.getId(), user.getUsername());
        }
        return map;
    }

    private ProjectOptionVO toOption(BizProject project) {
        ProjectOptionVO vo = new ProjectOptionVO();
        vo.setId(project.getId());
        vo.setProjectNo(project.getProjectNo());
        vo.setProjectName(project.getProjectName());
        return vo;
    }

    private Set<Long> buildUserIdSet(Long... ids) {
        Set<Long> set = new java.util.HashSet<>();
        for (Long id : ids) {
            if (id != null) {
                set.add(id);
            }
        }
        return set;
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

    private String generateProjectNo() {
        int year = LocalDateTime.now().getYear();
        LocalDateTime start = LocalDateTime.of(year, 1, 1, 0, 0, 0);
        LocalDateTime end = start.plusYears(1);
        Long count = projectMapper.selectCount(new LambdaQueryWrapper<BizProject>()
                .ge(BizProject::getCreatedAt, start)
                .lt(BizProject::getCreatedAt, end));
        long seq = (count == null ? 0L : count) + 1L;
        return String.format("DC%d-%04d", year, seq);
    }

    private void validateProjectDate(ProjectApplyRequest request) {
        if (request.getEndDate().isBefore(request.getStartDate())) {
            throw new BusinessException("结束日期不能早于开始日期");
        }
    }

    private byte[] buildApplyWord(BizProject project) {
        BizProjectApply apply = projectApplyMapper.selectOne(new LambdaQueryWrapper<BizProjectApply>()
                .eq(BizProjectApply::getProjectId, project.getId())
                .last("limit 1"));
        if (apply == null) {
            throw new BusinessException("项目申报内容不存在");
        }

        try (XWPFDocument document = new XWPFDocument();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            XWPFParagraph title = document.createParagraph();
            title.setAlignment(ParagraphAlignment.CENTER);
            XWPFRun titleRun = title.createRun();
            titleRun.setBold(true);
            titleRun.setFontSize(18);
            titleRun.setText("大学生创新创业项目申报书");

            appendLine(document, "项目编号", project.getProjectNo());
            appendLine(document, "项目名称", project.getProjectName());
            appendLine(document, "项目级别", project.getLevelCode());
            appendLine(document, "学科方向", project.getDisciplineCode());
            appendLine(document, "所属学院", project.getCollegeName());
            appendLine(document, "起止时间", project.getStartDate() + " 至 " + project.getEndDate());
            appendLine(document, "预算（元）", String.valueOf(project.getBudget()));
            appendLine(document, "申报内容", fallbackText(apply.getApplyContent()));
            appendLine(document, "创新点", fallbackText(apply.getInnovationPoint()));
            appendLine(document, "预期成果", fallbackText(apply.getExpectedResult()));
            appendLine(document, "附件路径", fallbackText(apply.getFilePath()));

            document.write(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new RuntimeException("导出Word失败", ex);
        }
    }

    private void appendLine(XWPFDocument document, String label, String value) {
        XWPFParagraph paragraph = document.createParagraph();
        XWPFRun run = paragraph.createRun();
        run.setBold(true);
        run.setText(label + "：");
        run.setBold(false);
        run.setText(value == null ? "-" : value);
    }

    private String fallbackText(String text) {
        if (!StringUtils.hasText(text)) {
            return "-";
        }
        return text.trim();
    }
}
