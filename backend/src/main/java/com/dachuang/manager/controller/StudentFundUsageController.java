package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.ProjectFundUsageVO;
import com.dachuang.manager.dto.StudentFundUsageSubmitRequest;
import com.dachuang.manager.service.FundUsageService;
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
@RequestMapping("/api/student/fund-usage")
public class StudentFundUsageController {

    private final FundUsageService fundUsageService;

    public StudentFundUsageController(FundUsageService fundUsageService) {
        this.fundUsageService = fundUsageService;
    }

    @PostMapping
    public ApiResponse<ProjectFundUsageVO> submit(@Valid @RequestBody StudentFundUsageSubmitRequest request,
                                                  Authentication authentication) {
        return ApiResponse.success(fundUsageService.submitByStudent(authentication.getName(), request));
    }

    @GetMapping("/page")
    public ApiResponse<Map<String, Object>> page(@RequestParam(defaultValue = "1") long page,
                                                 @RequestParam(defaultValue = "10") long size,
                                                 @RequestParam(required = false) Long projectId,
                                                 @RequestParam(required = false) String usageType,
                                                 Authentication authentication) {
        return ApiResponse.success(fundUsageService.pageForStudent(authentication.getName(), page, size, projectId, usageType));
    }
}
