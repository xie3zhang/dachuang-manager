package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.ProjectAchievementVO;
import com.dachuang.manager.dto.ProjectClosureVO;
import com.dachuang.manager.dto.StudentAchievementSubmitRequest;
import com.dachuang.manager.dto.StudentClosureSubmitRequest;
import com.dachuang.manager.service.ClosureService;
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
public class StudentClosureController {

    private final ClosureService closureService;

    public StudentClosureController(ClosureService closureService) {
        this.closureService = closureService;
    }

    @PostMapping("/closure")
    public ApiResponse<ProjectClosureVO> submitClosure(@Valid @RequestBody StudentClosureSubmitRequest request,
                                                       Authentication authentication) {
        return ApiResponse.success(closureService.submitClosure(authentication.getName(), request));
    }

    @GetMapping("/closure/page")
    public ApiResponse<Map<String, Object>> closurePage(@RequestParam(defaultValue = "1") long page,
                                                        @RequestParam(defaultValue = "10") long size,
                                                        @RequestParam(required = false) Long projectId,
                                                        Authentication authentication) {
        return ApiResponse.success(closureService.pageClosure(authentication.getName(), page, size, projectId));
    }

    @PostMapping("/achievement")
    public ApiResponse<ProjectAchievementVO> submitAchievement(@Valid @RequestBody StudentAchievementSubmitRequest request,
                                                               Authentication authentication) {
        return ApiResponse.success(closureService.submitAchievement(authentication.getName(), request));
    }

    @GetMapping("/achievement/page")
    public ApiResponse<Map<String, Object>> achievementPage(@RequestParam(defaultValue = "1") long page,
                                                            @RequestParam(defaultValue = "10") long size,
                                                            @RequestParam(required = false) Long projectId,
                                                            @RequestParam(required = false) String achievementType,
                                                            Authentication authentication) {
        return ApiResponse.success(closureService.pageAchievement(authentication.getName(), page, size, projectId, achievementType));
    }
}

