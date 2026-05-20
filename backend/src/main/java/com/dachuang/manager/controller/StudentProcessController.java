package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.ProjectChangeVO;
import com.dachuang.manager.dto.ProjectProgressVO;
import com.dachuang.manager.dto.ProjectTaskBookVO;
import com.dachuang.manager.dto.StudentChangeSubmitRequest;
import com.dachuang.manager.dto.StudentProgressSubmitRequest;
import com.dachuang.manager.dto.StudentTaskBookSubmitRequest;
import com.dachuang.manager.service.ProcessManagementService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/student")
public class StudentProcessController {

    private final ProcessManagementService processManagementService;

    public StudentProcessController(ProcessManagementService processManagementService) {
        this.processManagementService = processManagementService;
    }

    @PostMapping("/progress")
    public ApiResponse<ProjectProgressVO> submitProgress(@Valid @RequestBody StudentProgressSubmitRequest request,
                                                         Authentication authentication) {
        return ApiResponse.success(processManagementService.submitProgress(authentication.getName(), request));
    }

    @GetMapping("/progress/page")
    public ApiResponse<Map<String, Object>> progressPage(@RequestParam(defaultValue = "1") long page,
                                                         @RequestParam(defaultValue = "10") long size,
                                                         @RequestParam(required = false) Long projectId,
                                                         @RequestParam(required = false) String reviewStatus,
                                                         Authentication authentication) {
        return ApiResponse.success(processManagementService.pageStudentProgress(authentication.getName(), page, size, projectId, reviewStatus));
    }

    @PostMapping("/change")
    public ApiResponse<ProjectChangeVO> submitChange(@Valid @RequestBody StudentChangeSubmitRequest request,
                                                     Authentication authentication) {
        return ApiResponse.success(processManagementService.submitChange(authentication.getName(), request));
    }

    @GetMapping("/change/page")
    public ApiResponse<Map<String, Object>> changePage(@RequestParam(defaultValue = "1") long page,
                                                       @RequestParam(defaultValue = "10") long size,
                                                       @RequestParam(required = false) Long projectId,
                                                       @RequestParam(required = false) String reviewStatus,
                                                        Authentication authentication) {
        return ApiResponse.success(processManagementService.pageStudentChange(authentication.getName(), page, size, projectId, reviewStatus));
    }

    @PostMapping("/task-book")
    public ApiResponse<ProjectTaskBookVO> submitTaskBook(@Valid @RequestBody StudentTaskBookSubmitRequest request,
                                                         Authentication authentication) {
        return ApiResponse.success(processManagementService.submitTaskBook(authentication.getName(), request));
    }

    @GetMapping("/task-book/page")
    public ApiResponse<Map<String, Object>> taskBookPage(@RequestParam(defaultValue = "1") long page,
                                                         @RequestParam(defaultValue = "10") long size,
                                                         @RequestParam(required = false) Long projectId,
                                                         @RequestParam(required = false) String reviewStatus,
                                                         Authentication authentication) {
        return ApiResponse.success(processManagementService.pageStudentTaskBook(authentication.getName(), page, size, projectId, reviewStatus));
    }
}
