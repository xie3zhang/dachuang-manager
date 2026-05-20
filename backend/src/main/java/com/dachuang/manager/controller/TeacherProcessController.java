package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.ProjectOptionVO;
import com.dachuang.manager.dto.TeacherGuidanceLogSubmitRequest;
import com.dachuang.manager.dto.TeacherGuidanceLogVO;
import com.dachuang.manager.dto.TeacherReviewDetailVO;
import com.dachuang.manager.dto.TeacherReviewSubmitRequest;
import com.dachuang.manager.service.OperationLogService;
import com.dachuang.manager.service.ProcessManagementService;
import com.dachuang.manager.service.ProjectService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/teacher")
public class TeacherProcessController {

    private final ProcessManagementService processManagementService;
    private final ProjectService projectService;
    private final OperationLogService operationLogService;

    public TeacherProcessController(ProcessManagementService processManagementService,
                                    ProjectService projectService,
                                    OperationLogService operationLogService) {
        this.processManagementService = processManagementService;
        this.projectService = projectService;
        this.operationLogService = operationLogService;
    }

    @GetMapping("/review/page")
    public ApiResponse<Map<String, Object>> reviewPage(@RequestParam(defaultValue = "1") long page,
                                                       @RequestParam(defaultValue = "10") long size,
                                                       @RequestParam(required = false) String reviewStatus,
                                                       Authentication authentication) {
        return ApiResponse.success(processManagementService.pageTeacherReview(authentication.getName(), page, size, reviewStatus));
    }

    @GetMapping("/review/detail")
    public ApiResponse<TeacherReviewDetailVO> reviewDetail(@RequestParam String reviewType,
                                                           @RequestParam Long targetId,
                                                           Authentication authentication) {
        return ApiResponse.success(processManagementService.reviewDetail(authentication.getName(), reviewType, targetId));
    }

    @PostMapping("/review")
    public ApiResponse<Void> submitReview(@Valid @RequestBody TeacherReviewSubmitRequest request,
                                          Authentication authentication,
                                          HttpServletRequest servletRequest) {
        processManagementService.submitTeacherReview(authentication.getName(), request);
        operationLogService.log("TEACHER_REVIEW", authentication.getName(), "SUBMIT_REVIEW",
                servletRequest.getRequestURI(),
                "reviewType=" + request.getReviewType() + ",targetId=" + request.getTargetId() + ",result=" + request.getReviewResult(),
                200);
        return ApiResponse.success();
    }

    @GetMapping("/guidance-log/page")
    public ApiResponse<Map<String, Object>> guidancePage(@RequestParam(defaultValue = "1") long page,
                                                         @RequestParam(defaultValue = "10") long size,
                                                         @RequestParam(required = false) Long projectId,
                                                         Authentication authentication) {
        return ApiResponse.success(processManagementService.pageGuidanceLog(authentication.getName(), page, size, projectId));
    }

    @PostMapping("/guidance-log")
    public ApiResponse<TeacherGuidanceLogVO> submitGuidanceLog(@Valid @RequestBody TeacherGuidanceLogSubmitRequest request,
                                                               Authentication authentication,
                                                               HttpServletRequest servletRequest) {
        TeacherGuidanceLogVO vo = processManagementService.submitGuidanceLog(authentication.getName(), request);
        operationLogService.log("TEACHER_GUIDANCE", authentication.getName(), "SUBMIT_GUIDANCE_LOG",
                servletRequest.getRequestURI(),
                "projectId=" + request.getProjectId(),
                200);
        return ApiResponse.success(vo);
    }

    @GetMapping("/project/options")
    public ApiResponse<List<ProjectOptionVO>> options(Authentication authentication) {
        return ApiResponse.success(projectService.optionsForTeacher(authentication.getName()));
    }
}
