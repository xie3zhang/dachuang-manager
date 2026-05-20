package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.common.ProjectStatus;
import com.dachuang.manager.dto.ProjectChangeVO;
import com.dachuang.manager.dto.ProjectProgressVO;
import com.dachuang.manager.dto.ProjectTaskBookVO;
import com.dachuang.manager.dto.TeacherGuidanceLogSubmitRequest;
import com.dachuang.manager.dto.TeacherGuidanceLogVO;
import com.dachuang.manager.dto.TeacherReviewDetailVO;
import com.dachuang.manager.dto.TeacherReviewSubmitRequest;
import com.dachuang.manager.dto.TeacherReviewTaskVO;
import com.dachuang.manager.dto.StudentChangeSubmitRequest;
import com.dachuang.manager.dto.StudentProgressSubmitRequest;
import com.dachuang.manager.dto.StudentTaskBookSubmitRequest;
import com.dachuang.manager.entity.BizGuidanceLog;
import com.dachuang.manager.entity.BizProject;
import com.dachuang.manager.entity.BizProjectChange;
import com.dachuang.manager.entity.BizProjectClosure;
import com.dachuang.manager.entity.BizProjectProgress;
import com.dachuang.manager.entity.BizProjectStatusLog;
import com.dachuang.manager.entity.BizProjectTaskBook;
import com.dachuang.manager.entity.BizReviewRecord;
import com.dachuang.manager.entity.SysUser;
import com.dachuang.manager.mapper.BizGuidanceLogMapper;
import com.dachuang.manager.mapper.BizProjectChangeMapper;
import com.dachuang.manager.mapper.BizProjectClosureMapper;
import com.dachuang.manager.mapper.BizProjectMapper;
import com.dachuang.manager.mapper.BizProjectProgressMapper;
import com.dachuang.manager.mapper.BizProjectStatusLogMapper;
import com.dachuang.manager.mapper.BizProjectTaskBookMapper;
import com.dachuang.manager.mapper.BizReviewRecordMapper;
import com.dachuang.manager.mapper.SysUserMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ProcessManagementService {

    private static final String REVIEW_PENDING = "PENDING";
    private static final String REVIEW_APPROVED = "APPROVED";
    private static final String REVIEW_REJECTED = "REJECTED";
    private static final String REVIEW_TYPE_PROGRESS = "PROGRESS";
    private static final String REVIEW_TYPE_CHANGE = "CHANGE";
    private static final String REVIEW_TYPE_TASK_BOOK = "TASK_BOOK";
    private static final String REVIEW_TYPE_CLOSURE = "CLOSURE";

    private final BizProjectMapper projectMapper;
    private final BizProjectProgressMapper projectProgressMapper;
    private final BizProjectChangeMapper projectChangeMapper;
    private final BizProjectTaskBookMapper projectTaskBookMapper;
    private final BizProjectClosureMapper projectClosureMapper;
    private final BizProjectStatusLogMapper projectStatusLogMapper;
    private final BizReviewRecordMapper reviewRecordMapper;
    private final BizGuidanceLogMapper guidanceLogMapper;
    private final SysUserMapper sysUserMapper;
    private final WorkflowWindowService workflowWindowService;
    private final MessageService messageService;

    public ProcessManagementService(BizProjectMapper projectMapper,
                                    BizProjectProgressMapper projectProgressMapper,
                                    BizProjectChangeMapper projectChangeMapper,
                                    BizProjectTaskBookMapper projectTaskBookMapper,
                                    BizProjectClosureMapper projectClosureMapper,
                                    BizProjectStatusLogMapper projectStatusLogMapper,
                                    BizReviewRecordMapper reviewRecordMapper,
                                    BizGuidanceLogMapper guidanceLogMapper,
                                    SysUserMapper sysUserMapper,
                                    WorkflowWindowService workflowWindowService,
                                    MessageService messageService) {
        this.projectMapper = projectMapper;
        this.projectProgressMapper = projectProgressMapper;
        this.projectChangeMapper = projectChangeMapper;
        this.projectTaskBookMapper = projectTaskBookMapper;
        this.projectClosureMapper = projectClosureMapper;
        this.projectStatusLogMapper = projectStatusLogMapper;
        this.reviewRecordMapper = reviewRecordMapper;
        this.guidanceLogMapper = guidanceLogMapper;
        this.sysUserMapper = sysUserMapper;
        this.workflowWindowService = workflowWindowService;
        this.messageService = messageService;
    }

    @Transactional(rollbackFor = Exception.class)
    public ProjectProgressVO submitProgress(String studentUsername, StudentProgressSubmitRequest request) {
        workflowWindowService.ensureNodeOpen(WorkflowWindowService.PROGRESS_REPORT_NODE, "进度报告");
        SysUser student = getUserByUsernameOrThrow(studentUsername);
        BizProject project = getStudentProjectOrThrow(request.getProjectId(), student.getId());

        long count = projectProgressMapper.selectCount(new LambdaQueryWrapper<BizProjectProgress>()
                .eq(BizProjectProgress::getProjectId, project.getId()));
        BizProjectProgress progress = new BizProjectProgress();
        progress.setProjectId(project.getId());
        progress.setPeriodNo((int) count + 1);
        progress.setReportTitle(request.getReportTitle());
        progress.setReportContent(request.getReportContent());
        progress.setProgressPercent(request.getProgressPercent());
        progress.setFilePath(request.getFilePath());
        progress.setReviewStatus(REVIEW_PENDING);
        progress.setCreatedAt(LocalDateTime.now());
        progress.setUpdatedAt(LocalDateTime.now());
        projectProgressMapper.insert(progress);

        if (project.getExpertUserId() != null) {
            messageService.sendMessage(
                    student.getId(),
                    project.getExpertUserId(),
                    project.getId(),
                    "PROGRESS_SUBMITTED",
                    "学生" + student.getUsername() + "提交了项目[" + project.getProjectNo() + "]进度报告"
            );
        }
        return toProgressVO(progress, project);
    }

    @Transactional(rollbackFor = Exception.class)
    public ProjectChangeVO submitChange(String studentUsername, StudentChangeSubmitRequest request) {
        workflowWindowService.ensureNodeOpen(WorkflowWindowService.PROJECT_CHANGE_NODE, "变更申请");
        SysUser student = getUserByUsernameOrThrow(studentUsername);
        BizProject project = getStudentProjectOrThrow(request.getProjectId(), student.getId());

        BizProjectChange change = new BizProjectChange();
        change.setProjectId(project.getId());
        change.setChangeType(request.getChangeType());
        change.setChangeReason(request.getChangeReason());
        change.setBeforeJson(request.getBeforeJson());
        change.setAfterJson(request.getAfterJson());
        change.setReviewStatus(REVIEW_PENDING);
        change.setCreatedAt(LocalDateTime.now());
        change.setUpdatedAt(LocalDateTime.now());
        projectChangeMapper.insert(change);

        if (project.getExpertUserId() != null) {
            messageService.sendMessage(
                    student.getId(),
                    project.getExpertUserId(),
                    project.getId(),
                    "CHANGE_SUBMITTED",
                    "学生" + student.getUsername() + "提交了项目[" + project.getProjectNo() + "]变更申请"
            );
        }
        return toChangeVO(change, project);
    }

    @Transactional(rollbackFor = Exception.class)
    public ProjectTaskBookVO submitTaskBook(String studentUsername, StudentTaskBookSubmitRequest request) {
        workflowWindowService.ensureNodeOpen(WorkflowWindowService.TASK_BOOK_SUBMIT_NODE, "申报书提交");
        SysUser student = getUserByUsernameOrThrow(studentUsername);
        BizProject project = getStudentProjectOrThrow(request.getProjectId(), student.getId());

        BizProjectTaskBook taskBook = projectTaskBookMapper.selectOne(new LambdaQueryWrapper<BizProjectTaskBook>()
                .eq(BizProjectTaskBook::getProjectId, project.getId())
                .last("limit 1"));
        if (taskBook == null) {
            taskBook = new BizProjectTaskBook();
            taskBook.setProjectId(project.getId());
            taskBook.setCreatedAt(LocalDateTime.now());
        }
        taskBook.setTaskTitle(request.getTaskTitle().trim());
        taskBook.setTaskContent(request.getTaskContent().trim());
        taskBook.setFilePath(request.getFilePath());
        taskBook.setReviewStatus(REVIEW_PENDING);
        taskBook.setReviewComment(null);
        taskBook.setUpdatedAt(LocalDateTime.now());
        if (taskBook.getId() == null) {
            projectTaskBookMapper.insert(taskBook);
        } else {
            projectTaskBookMapper.updateById(taskBook);
        }

        if (project.getExpertUserId() != null) {
            messageService.sendMessage(
                    student.getId(),
                    project.getExpertUserId(),
                    project.getId(),
                    "TASK_BOOK_SUBMITTED",
                    "学生" + student.getUsername() + "提交了项目[" + project.getProjectNo() + "]申报书"
            );
        }
        return toTaskBookVO(taskBook, project);
    }

    public Map<String, Object> pageStudentProgress(String studentUsername, long pageNo, long pageSize, Long projectId, String reviewStatus) {
        SysUser student = getUserByUsernameOrThrow(studentUsername);
        Set<Long> projectIds = listStudentProjectIds(student.getId(), projectId);
        if (projectIds.isEmpty()) {
            return emptyPage(pageNo, pageSize);
        }

        LambdaQueryWrapper<BizProjectProgress> wrapper = new LambdaQueryWrapper<BizProjectProgress>()
                .in(BizProjectProgress::getProjectId, projectIds);
        if (StringUtils.hasText(reviewStatus)) {
            wrapper.eq(BizProjectProgress::getReviewStatus, reviewStatus);
        }
        wrapper.orderByDesc(BizProjectProgress::getCreatedAt);
        Page<BizProjectProgress> page = projectProgressMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);
        Map<Long, BizProject> projectMap = mapProjects(page.getRecords().stream().map(BizProjectProgress::getProjectId).collect(Collectors.toSet()));

        List<ProjectProgressVO> list = page.getRecords().stream()
                .map(item -> toProgressVO(item, projectMap.get(item.getProjectId())))
                .collect(Collectors.toList());
        return Map.of("list", list, "total", page.getTotal(), "page", page.getCurrent(), "size", page.getSize());
    }

    public Map<String, Object> pageStudentChange(String studentUsername, long pageNo, long pageSize, Long projectId, String reviewStatus) {
        SysUser student = getUserByUsernameOrThrow(studentUsername);
        Set<Long> projectIds = listStudentProjectIds(student.getId(), projectId);
        if (projectIds.isEmpty()) {
            return emptyPage(pageNo, pageSize);
        }

        LambdaQueryWrapper<BizProjectChange> wrapper = new LambdaQueryWrapper<BizProjectChange>()
                .in(BizProjectChange::getProjectId, projectIds);
        if (StringUtils.hasText(reviewStatus)) {
            wrapper.eq(BizProjectChange::getReviewStatus, reviewStatus);
        }
        wrapper.orderByDesc(BizProjectChange::getCreatedAt);
        Page<BizProjectChange> page = projectChangeMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);
        Map<Long, BizProject> projectMap = mapProjects(page.getRecords().stream().map(BizProjectChange::getProjectId).collect(Collectors.toSet()));

        List<ProjectChangeVO> list = page.getRecords().stream()
                .map(item -> toChangeVO(item, projectMap.get(item.getProjectId())))
                .collect(Collectors.toList());
        return Map.of("list", list, "total", page.getTotal(), "page", page.getCurrent(), "size", page.getSize());
    }

    public Map<String, Object> pageStudentTaskBook(String studentUsername, long pageNo, long pageSize, Long projectId, String reviewStatus) {
        SysUser student = getUserByUsernameOrThrow(studentUsername);
        Set<Long> projectIds = listStudentProjectIds(student.getId(), projectId);
        if (projectIds.isEmpty()) {
            return emptyPage(pageNo, pageSize);
        }

        LambdaQueryWrapper<BizProjectTaskBook> query = new LambdaQueryWrapper<BizProjectTaskBook>()
                .in(BizProjectTaskBook::getProjectId, projectIds);
        if (StringUtils.hasText(reviewStatus)) {
            query.eq(BizProjectTaskBook::getReviewStatus, reviewStatus);
        }
        query.orderByDesc(BizProjectTaskBook::getUpdatedAt);
        Page<BizProjectTaskBook> page = projectTaskBookMapper.selectPage(new Page<>(pageNo, pageSize), query);
        Map<Long, BizProject> projectMap = mapProjects(page.getRecords().stream().map(BizProjectTaskBook::getProjectId).collect(Collectors.toSet()));
        List<ProjectTaskBookVO> list = page.getRecords().stream()
                .map(item -> toTaskBookVO(item, projectMap.get(item.getProjectId())))
                .collect(Collectors.toList());
        return Map.of("list", list, "total", page.getTotal(), "page", page.getCurrent(), "size", page.getSize());
    }

    public Map<String, Object> pageTeacherReview(String teacherUsername, long pageNo, long pageSize, String reviewStatus) {
        SysUser teacher = getUserByUsernameOrThrow(teacherUsername);
        List<BizProject> projects = projectMapper.selectList(new LambdaQueryWrapper<BizProject>()
                .eq(BizProject::getExpertUserId, teacher.getId()));
        if (projects.isEmpty()) {
            return emptyPage(pageNo, pageSize);
        }
        Set<Long> projectIds = projects.stream().map(BizProject::getId).collect(Collectors.toSet());
        Map<Long, BizProject> projectMap = projects.stream().collect(Collectors.toMap(BizProject::getId, p -> p));
        Map<Long, String> usernames = mapUsernames(projects.stream().map(BizProject::getLeaderUserId).collect(Collectors.toSet()));

        LambdaQueryWrapper<BizProjectProgress> progressQuery = new LambdaQueryWrapper<BizProjectProgress>()
                .in(BizProjectProgress::getProjectId, projectIds);
        LambdaQueryWrapper<BizProjectChange> changeQuery = new LambdaQueryWrapper<BizProjectChange>()
                .in(BizProjectChange::getProjectId, projectIds);
        LambdaQueryWrapper<BizProjectTaskBook> taskBookQuery = new LambdaQueryWrapper<BizProjectTaskBook>()
                .in(BizProjectTaskBook::getProjectId, projectIds);
        LambdaQueryWrapper<BizProjectClosure> closureQuery = new LambdaQueryWrapper<BizProjectClosure>()
                .in(BizProjectClosure::getProjectId, projectIds);
        if (StringUtils.hasText(reviewStatus)) {
            progressQuery.eq(BizProjectProgress::getReviewStatus, reviewStatus);
            changeQuery.eq(BizProjectChange::getReviewStatus, reviewStatus);
            taskBookQuery.eq(BizProjectTaskBook::getReviewStatus, reviewStatus);
            closureQuery.eq(BizProjectClosure::getReviewStatus, reviewStatus);
        }
        List<BizProjectProgress> progressList = projectProgressMapper.selectList(progressQuery);
        List<BizProjectChange> changeList = projectChangeMapper.selectList(changeQuery);
        List<BizProjectTaskBook> taskBookList = projectTaskBookMapper.selectList(taskBookQuery);
        List<BizProjectClosure> closureList = projectClosureMapper.selectList(closureQuery);

        List<TeacherReviewTaskVO> tasks = new ArrayList<>();
        for (BizProjectProgress progress : progressList) {
            BizProject project = projectMap.get(progress.getProjectId());
            if (project == null) continue;
            TeacherReviewTaskVO task = new TeacherReviewTaskVO();
            task.setReviewType(REVIEW_TYPE_PROGRESS);
            task.setTargetId(progress.getId());
            task.setProjectId(project.getId());
            task.setProjectNo(project.getProjectNo());
            task.setProjectName(project.getProjectName());
            task.setSubmitterUsername(usernames.getOrDefault(project.getLeaderUserId(), ""));
            task.setSummary(progress.getReportTitle());
            task.setReviewStatus(progress.getReviewStatus());
            task.setSubmittedAt(progress.getCreatedAt());
            tasks.add(task);
        }
        for (BizProjectChange change : changeList) {
            BizProject project = projectMap.get(change.getProjectId());
            if (project == null) continue;
            TeacherReviewTaskVO task = new TeacherReviewTaskVO();
            task.setReviewType(REVIEW_TYPE_CHANGE);
            task.setTargetId(change.getId());
            task.setProjectId(project.getId());
            task.setProjectNo(project.getProjectNo());
            task.setProjectName(project.getProjectName());
            task.setSubmitterUsername(usernames.getOrDefault(project.getLeaderUserId(), ""));
            task.setSummary(change.getChangeType() + " - " + change.getChangeReason());
            task.setReviewStatus(change.getReviewStatus());
            task.setSubmittedAt(change.getCreatedAt());
            tasks.add(task);
        }
        for (BizProjectTaskBook taskBook : taskBookList) {
            BizProject project = projectMap.get(taskBook.getProjectId());
            if (project == null) continue;
            TeacherReviewTaskVO task = new TeacherReviewTaskVO();
            task.setReviewType(REVIEW_TYPE_TASK_BOOK);
            task.setTargetId(taskBook.getId());
            task.setProjectId(project.getId());
            task.setProjectNo(project.getProjectNo());
            task.setProjectName(project.getProjectName());
            task.setSubmitterUsername(usernames.getOrDefault(project.getLeaderUserId(), ""));
            task.setSummary(taskBook.getTaskTitle());
            task.setReviewStatus(taskBook.getReviewStatus());
            task.setSubmittedAt(taskBook.getUpdatedAt());
            tasks.add(task);
        }
        for (BizProjectClosure closure : closureList) {
            BizProject project = projectMap.get(closure.getProjectId());
            if (project == null) continue;
            TeacherReviewTaskVO task = new TeacherReviewTaskVO();
            task.setReviewType(REVIEW_TYPE_CLOSURE);
            task.setTargetId(closure.getId());
            task.setProjectId(project.getId());
            task.setProjectNo(project.getProjectNo());
            task.setProjectName(project.getProjectName());
            task.setSubmitterUsername(usernames.getOrDefault(project.getLeaderUserId(), ""));
            task.setSummary(closure.getSummary());
            task.setReviewStatus(closure.getReviewStatus());
            task.setSubmittedAt(closure.getUpdatedAt());
            tasks.add(task);
        }
        tasks.sort(Comparator.comparing(TeacherReviewTaskVO::getSubmittedAt, Comparator.nullsLast(Comparator.reverseOrder())));

        int total = tasks.size();
        int from = (int) ((pageNo - 1) * pageSize);
        int to = Math.min(from + (int) pageSize, total);
        List<TeacherReviewTaskVO> pageList = from >= total ? Collections.emptyList() : tasks.subList(from, to);
        return Map.of("list", pageList, "total", total, "page", pageNo, "size", pageSize);
    }

    public TeacherReviewDetailVO reviewDetail(String teacherUsername, String reviewType, Long targetId) {
        if (!REVIEW_TYPE_PROGRESS.equals(reviewType)
                && !REVIEW_TYPE_CHANGE.equals(reviewType)
                && !REVIEW_TYPE_TASK_BOOK.equals(reviewType)
                && !REVIEW_TYPE_CLOSURE.equals(reviewType)) {
            throw new BusinessException("评审类型非法");
        }
        SysUser teacher = getUserByUsernameOrThrow(teacherUsername);
        if (REVIEW_TYPE_PROGRESS.equals(reviewType)) {
            BizProjectProgress progress = projectProgressMapper.selectById(targetId);
            if (progress == null) {
                throw new BusinessException("进度报告不存在");
            }
            BizProject project = getTeacherProjectOrThrow(progress.getProjectId(), teacher.getId());
            return toReviewDetail(progress, project);
        }
        BizProjectChange change = projectChangeMapper.selectById(targetId);
        if (REVIEW_TYPE_CHANGE.equals(reviewType)) {
            if (change == null) {
                throw new BusinessException("变更申请不存在");
            }
            BizProject project = getTeacherProjectOrThrow(change.getProjectId(), teacher.getId());
            return toReviewDetail(change, project);
        }
        if (REVIEW_TYPE_TASK_BOOK.equals(reviewType)) {
            BizProjectTaskBook taskBook = projectTaskBookMapper.selectById(targetId);
            if (taskBook == null) {
                throw new BusinessException("申报书不存在");
            }
            BizProject project = getTeacherProjectOrThrow(taskBook.getProjectId(), teacher.getId());
            return toReviewDetail(taskBook, project);
        }
        BizProjectClosure closure = projectClosureMapper.selectById(targetId);
        if (closure == null) {
            throw new BusinessException("结题报告不存在");
        }
        BizProject project = getTeacherProjectOrThrow(closure.getProjectId(), teacher.getId());
        return toReviewDetail(closure, project);
    }

    @Transactional(rollbackFor = Exception.class)
    public void submitTeacherReview(String teacherUsername, TeacherReviewSubmitRequest request) {
        workflowWindowService.ensureNodeOpen(WorkflowWindowService.TEACHER_REVIEW_NODE, "教师评审");
        if (!REVIEW_TYPE_PROGRESS.equals(request.getReviewType())
                && !REVIEW_TYPE_CHANGE.equals(request.getReviewType())
                && !REVIEW_TYPE_TASK_BOOK.equals(request.getReviewType())
                && !REVIEW_TYPE_CLOSURE.equals(request.getReviewType())) {
            throw new BusinessException("评审类型非法");
        }
        if (!REVIEW_APPROVED.equals(request.getReviewResult()) && !REVIEW_REJECTED.equals(request.getReviewResult())) {
            throw new BusinessException("评审结果非法");
        }
        if (REVIEW_REJECTED.equals(request.getReviewResult()) && !StringUtils.hasText(request.getReviewComment())) {
            throw new BusinessException("驳回必须填写原因");
        }

        SysUser teacher = getUserByUsernameOrThrow(teacherUsername);
        if (REVIEW_TYPE_PROGRESS.equals(request.getReviewType())) {
            reviewProgress(teacher, request);
            return;
        }
        if (REVIEW_TYPE_CHANGE.equals(request.getReviewType())) {
            reviewChange(teacher, request);
            return;
        }
        if (REVIEW_TYPE_TASK_BOOK.equals(request.getReviewType())) {
            reviewTaskBook(teacher, request);
            return;
        }
        reviewClosure(teacher, request);
    }

    @Transactional(rollbackFor = Exception.class)
    public TeacherGuidanceLogVO submitGuidanceLog(String teacherUsername, TeacherGuidanceLogSubmitRequest request) {
        workflowWindowService.ensureNodeOpen(WorkflowWindowService.GUIDANCE_LOG_NODE, "指导日志");
        SysUser teacher = getUserByUsernameOrThrow(teacherUsername);
        BizProject project = getTeacherProjectOrThrow(request.getProjectId(), teacher.getId());

        BizGuidanceLog log = new BizGuidanceLog();
        log.setProjectId(project.getId());
        log.setTeacherUserId(teacher.getId());
        log.setContent(request.getContent());
        log.setGuidanceDate(request.getGuidanceDate());
        log.setCreatedAt(LocalDateTime.now());
        guidanceLogMapper.insert(log);

        messageService.sendMessage(
                teacher.getId(),
                project.getLeaderUserId(),
                project.getId(),
                "GUIDANCE_LOG",
                "教师" + teacher.getUsername() + "更新了项目[" + project.getProjectNo() + "]指导日志"
        );
        return toGuidanceLogVO(log, project);
    }

    public Map<String, Object> pageGuidanceLog(String teacherUsername, long pageNo, long pageSize, Long projectId) {
        SysUser teacher = getUserByUsernameOrThrow(teacherUsername);
        LambdaQueryWrapper<BizGuidanceLog> wrapper = new LambdaQueryWrapper<BizGuidanceLog>()
                .eq(BizGuidanceLog::getTeacherUserId, teacher.getId());
        if (projectId != null) {
            wrapper.eq(BizGuidanceLog::getProjectId, projectId);
        }
        wrapper.orderByDesc(BizGuidanceLog::getGuidanceDate);
        Page<BizGuidanceLog> page = guidanceLogMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);

        Map<Long, BizProject> projectMap = mapProjects(page.getRecords().stream().map(BizGuidanceLog::getProjectId).collect(Collectors.toSet()));
        List<TeacherGuidanceLogVO> list = page.getRecords().stream()
                .map(item -> toGuidanceLogVO(item, projectMap.get(item.getProjectId())))
                .collect(Collectors.toList());
        return Map.of("list", list, "total", page.getTotal(), "page", page.getCurrent(), "size", page.getSize());
    }

    private void reviewProgress(SysUser teacher, TeacherReviewSubmitRequest request) {
        BizProjectProgress progress = projectProgressMapper.selectById(request.getTargetId());
        if (progress == null) {
            throw new BusinessException("进度报告不存在");
        }
        BizProject project = getTeacherProjectOrThrow(progress.getProjectId(), teacher.getId());
        if (!REVIEW_PENDING.equals(progress.getReviewStatus())) {
            throw new BusinessException("该进度报告已审核");
        }
        progress.setReviewStatus(request.getReviewResult());
        progress.setReviewComment(request.getReviewComment());
        progress.setUpdatedAt(LocalDateTime.now());
        projectProgressMapper.updateById(progress);

        createReviewRecord(project.getId(), REVIEW_TYPE_PROGRESS, progress.getId(), teacher.getId(), request);
        sendReviewResultMessage(teacher, project, request, "进度报告");
    }

    private void reviewChange(SysUser teacher, TeacherReviewSubmitRequest request) {
        BizProjectChange change = projectChangeMapper.selectById(request.getTargetId());
        if (change == null) {
            throw new BusinessException("变更申请不存在");
        }
        BizProject project = getTeacherProjectOrThrow(change.getProjectId(), teacher.getId());
        if (!REVIEW_PENDING.equals(change.getReviewStatus())) {
            throw new BusinessException("该变更申请已审核");
        }
        change.setReviewStatus(request.getReviewResult());
        change.setReviewComment(request.getReviewComment());
        change.setUpdatedAt(LocalDateTime.now());
        projectChangeMapper.updateById(change);

        createReviewRecord(project.getId(), REVIEW_TYPE_CHANGE, change.getId(), teacher.getId(), request);
        sendReviewResultMessage(teacher, project, request, "变更申请");
    }

    private void reviewTaskBook(SysUser teacher, TeacherReviewSubmitRequest request) {
        BizProjectTaskBook taskBook = projectTaskBookMapper.selectById(request.getTargetId());
        if (taskBook == null) {
            throw new BusinessException("申报书不存在");
        }
        BizProject project = getTeacherProjectOrThrow(taskBook.getProjectId(), teacher.getId());
        if (!REVIEW_PENDING.equals(taskBook.getReviewStatus())) {
            throw new BusinessException("该申报书已审核");
        }
        taskBook.setReviewStatus(request.getReviewResult());
        taskBook.setReviewComment(request.getReviewComment());
        taskBook.setUpdatedAt(LocalDateTime.now());
        projectTaskBookMapper.updateById(taskBook);

        createReviewRecord(project.getId(), REVIEW_TYPE_TASK_BOOK, taskBook.getId(), teacher.getId(), request);
        sendReviewResultMessage(teacher, project, request, "申报书");
    }

    private void reviewClosure(SysUser teacher, TeacherReviewSubmitRequest request) {
        BizProjectClosure closure = projectClosureMapper.selectById(request.getTargetId());
        if (closure == null) {
            throw new BusinessException("结题报告不存在");
        }
        BizProject project = getTeacherProjectOrThrow(closure.getProjectId(), teacher.getId());
        if (!REVIEW_PENDING.equals(closure.getReviewStatus())) {
            throw new BusinessException("该结题报告已审核");
        }
        closure.setReviewStatus(request.getReviewResult());
        if (request.getFinalScore() != null) {
            closure.setFinalScore(request.getFinalScore());
        }
        closure.setUpdatedAt(LocalDateTime.now());
        projectClosureMapper.updateById(closure);

        createReviewRecord(project.getId(), REVIEW_TYPE_CLOSURE, closure.getId(), teacher.getId(), request);
        sendReviewResultMessage(teacher, project, request, "结题报告");

        if (REVIEW_APPROVED.equals(request.getReviewResult())) {
            String fromStatus = project.getStatusCode();
            project.setStatusCode(ProjectStatus.CLOSED);
            project.setCurrentStage(ProjectStatus.CLOSED);
            project.setUpdatedAt(LocalDateTime.now());
            projectMapper.updateById(project);

            BizProjectStatusLog log = new BizProjectStatusLog();
            log.setProjectId(project.getId());
            log.setFromStatus(fromStatus);
            log.setToStatus(ProjectStatus.CLOSED);
            log.setOperatorUserId(teacher.getId());
            log.setRemark("教师审核通过结题");
            log.setCreatedAt(LocalDateTime.now());
            projectStatusLogMapper.insert(log);
        }
    }

    private void createReviewRecord(Long projectId, String reviewType, Long targetId, Long teacherId, TeacherReviewSubmitRequest request) {
        BizReviewRecord record = new BizReviewRecord();
        record.setProjectId(projectId);
        record.setReviewType(reviewType);
        record.setTargetId(targetId);
        record.setReviewerUserId(teacherId);
        record.setReviewResult(request.getReviewResult());
        record.setReviewComment(request.getReviewComment());
        record.setReviewedAt(LocalDateTime.now());
        reviewRecordMapper.insert(record);
    }

    private void sendReviewResultMessage(SysUser teacher, BizProject project, TeacherReviewSubmitRequest request, String targetName) {
        String resultLabel = REVIEW_APPROVED.equals(request.getReviewResult()) ? "通过" : "驳回";
        String suffix = StringUtils.hasText(request.getReviewComment()) ? ("，意见：" + request.getReviewComment()) : "";
        messageService.sendMessage(
                teacher.getId(),
                project.getLeaderUserId(),
                project.getId(),
                "REVIEW_RESULT",
                "项目[" + project.getProjectNo() + "]" + targetName + "审核结果：" + resultLabel + suffix
        );
    }

    private Set<Long> listStudentProjectIds(Long studentId, Long projectId) {
        LambdaQueryWrapper<BizProject> wrapper = new LambdaQueryWrapper<BizProject>()
                .eq(BizProject::getLeaderUserId, studentId);
        if (projectId != null) {
            wrapper.eq(BizProject::getId, projectId);
        }
        return projectMapper.selectList(wrapper).stream().map(BizProject::getId).collect(Collectors.toSet());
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

    private BizProject getTeacherProjectOrThrow(Long projectId, Long teacherId) {
        BizProject project = projectMapper.selectById(projectId);
        if (project == null) {
            throw new BusinessException("项目不存在");
        }
        if (project.getExpertUserId() == null || !teacherId.equals(project.getExpertUserId())) {
            throw new BusinessException("该项目未分配给当前教师");
        }
        return project;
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

    private Map<Long, BizProject> mapProjects(Set<Long> projectIds) {
        if (projectIds == null || projectIds.isEmpty()) {
            return Map.of();
        }
        List<BizProject> projects = projectMapper.selectBatchIds(projectIds);
        return projects.stream().collect(Collectors.toMap(BizProject::getId, p -> p));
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

    private ProjectProgressVO toProgressVO(BizProjectProgress progress, BizProject project) {
        ProjectProgressVO vo = new ProjectProgressVO();
        vo.setId(progress.getId());
        vo.setProjectId(progress.getProjectId());
        vo.setPeriodNo(progress.getPeriodNo());
        vo.setReportTitle(progress.getReportTitle());
        vo.setReportContent(progress.getReportContent());
        vo.setProgressPercent(progress.getProgressPercent());
        vo.setFilePath(progress.getFilePath());
        vo.setReviewStatus(progress.getReviewStatus());
        vo.setReviewComment(progress.getReviewComment());
        vo.setCreatedAt(progress.getCreatedAt());
        if (project != null) {
            vo.setProjectNo(project.getProjectNo());
            vo.setProjectName(project.getProjectName());
        }
        return vo;
    }

    private ProjectChangeVO toChangeVO(BizProjectChange change, BizProject project) {
        ProjectChangeVO vo = new ProjectChangeVO();
        vo.setId(change.getId());
        vo.setProjectId(change.getProjectId());
        vo.setChangeType(change.getChangeType());
        vo.setChangeReason(change.getChangeReason());
        vo.setReviewStatus(change.getReviewStatus());
        vo.setReviewComment(change.getReviewComment());
        vo.setCreatedAt(change.getCreatedAt());
        if (project != null) {
            vo.setProjectNo(project.getProjectNo());
            vo.setProjectName(project.getProjectName());
        }
        return vo;
    }

    private ProjectTaskBookVO toTaskBookVO(BizProjectTaskBook taskBook, BizProject project) {
        ProjectTaskBookVO vo = new ProjectTaskBookVO();
        vo.setId(taskBook.getId());
        vo.setProjectId(taskBook.getProjectId());
        vo.setTaskTitle(taskBook.getTaskTitle());
        vo.setTaskContent(taskBook.getTaskContent());
        vo.setFilePath(taskBook.getFilePath());
        vo.setReviewStatus(taskBook.getReviewStatus());
        vo.setReviewComment(taskBook.getReviewComment());
        vo.setCreatedAt(taskBook.getCreatedAt());
        if (project != null) {
            vo.setProjectNo(project.getProjectNo());
            vo.setProjectName(project.getProjectName());
        }
        return vo;
    }

    private TeacherGuidanceLogVO toGuidanceLogVO(BizGuidanceLog log, BizProject project) {
        TeacherGuidanceLogVO vo = new TeacherGuidanceLogVO();
        vo.setId(log.getId());
        vo.setProjectId(log.getProjectId());
        vo.setContent(log.getContent());
        vo.setGuidanceDate(log.getGuidanceDate());
        vo.setCreatedAt(log.getCreatedAt());
        if (project != null) {
            vo.setProjectNo(project.getProjectNo());
            vo.setProjectName(project.getProjectName());
        }
        return vo;
    }

    private TeacherReviewDetailVO toReviewDetail(BizProjectProgress progress, BizProject project) {
        TeacherReviewDetailVO vo = new TeacherReviewDetailVO();
        vo.setReviewType(REVIEW_TYPE_PROGRESS);
        vo.setTargetId(progress.getId());
        vo.setProjectId(project.getId());
        vo.setProjectNo(project.getProjectNo());
        vo.setProjectName(project.getProjectName());
        vo.setLeaderUsername(mapUsernames(Set.of(project.getLeaderUserId())).getOrDefault(project.getLeaderUserId(), ""));
        vo.setReviewStatus(progress.getReviewStatus());
        vo.setReviewComment(progress.getReviewComment());
        vo.setSubmittedAt(progress.getCreatedAt());
        vo.setReportTitle(progress.getReportTitle());
        vo.setReportContent(progress.getReportContent());
        vo.setProgressPercent(progress.getProgressPercent());
        vo.setFilePath(progress.getFilePath());
        return vo;
    }

    private TeacherReviewDetailVO toReviewDetail(BizProjectChange change, BizProject project) {
        TeacherReviewDetailVO vo = new TeacherReviewDetailVO();
        vo.setReviewType(REVIEW_TYPE_CHANGE);
        vo.setTargetId(change.getId());
        vo.setProjectId(project.getId());
        vo.setProjectNo(project.getProjectNo());
        vo.setProjectName(project.getProjectName());
        vo.setLeaderUsername(mapUsernames(Set.of(project.getLeaderUserId())).getOrDefault(project.getLeaderUserId(), ""));
        vo.setReviewStatus(change.getReviewStatus());
        vo.setReviewComment(change.getReviewComment());
        vo.setSubmittedAt(change.getCreatedAt());
        vo.setChangeType(change.getChangeType());
        vo.setChangeReason(change.getChangeReason());
        vo.setBeforeJson(change.getBeforeJson());
        vo.setAfterJson(change.getAfterJson());
        return vo;
    }

    private TeacherReviewDetailVO toReviewDetail(BizProjectTaskBook taskBook, BizProject project) {
        TeacherReviewDetailVO vo = new TeacherReviewDetailVO();
        vo.setReviewType(REVIEW_TYPE_TASK_BOOK);
        vo.setTargetId(taskBook.getId());
        vo.setProjectId(project.getId());
        vo.setProjectNo(project.getProjectNo());
        vo.setProjectName(project.getProjectName());
        vo.setLeaderUsername(mapUsernames(Set.of(project.getLeaderUserId())).getOrDefault(project.getLeaderUserId(), ""));
        vo.setReviewStatus(taskBook.getReviewStatus());
        vo.setReviewComment(taskBook.getReviewComment());
        vo.setSubmittedAt(taskBook.getUpdatedAt());
        vo.setTaskTitle(taskBook.getTaskTitle());
        vo.setTaskContent(taskBook.getTaskContent());
        vo.setFilePath(taskBook.getFilePath());
        return vo;
    }

    private TeacherReviewDetailVO toReviewDetail(BizProjectClosure closure, BizProject project) {
        TeacherReviewDetailVO vo = new TeacherReviewDetailVO();
        vo.setReviewType(REVIEW_TYPE_CLOSURE);
        vo.setTargetId(closure.getId());
        vo.setProjectId(project.getId());
        vo.setProjectNo(project.getProjectNo());
        vo.setProjectName(project.getProjectName());
        vo.setLeaderUsername(mapUsernames(Set.of(project.getLeaderUserId())).getOrDefault(project.getLeaderUserId(), ""));
        vo.setReviewStatus(closure.getReviewStatus());
        vo.setSubmittedAt(closure.getUpdatedAt());
        vo.setClosureSummary(closure.getSummary());
        vo.setFinalScore(closure.getFinalScore());
        return vo;
    }

    private Map<String, Object> emptyPage(long pageNo, long pageSize) {
        return Map.of("list", Collections.emptyList(), "total", 0, "page", pageNo, "size", pageSize);
    }
}
