package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.service.OperationLogService;
import com.dachuang.manager.service.ProjectSearchService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.time.LocalDateTime;
import java.util.Map;

@RestController
@RequestMapping("/api/admin/setting")
public class AdminSettingController {

    private final ProjectSearchService projectSearchService;
    private final OperationLogService operationLogService;

    public AdminSettingController(ProjectSearchService projectSearchService, OperationLogService operationLogService) {
        this.projectSearchService = projectSearchService;
        this.operationLogService = operationLogService;
    }

    @GetMapping("/project-search")
    public ApiResponse<Map<String, Object>> projectSearch(@RequestParam(defaultValue = "1") long page,
                                                          @RequestParam(defaultValue = "10") long size,
                                                          @RequestParam(required = false) String projectName,
                                                          @RequestParam(required = false) String leaderUsername,
                                                          @RequestParam(required = false) String collegeName,
                                                          @RequestParam(required = false) String keyword) {
        return ApiResponse.success(projectSearchService.search(page, size, projectName, leaderUsername, collegeName, keyword));
    }

    @PostMapping("/project-index/sync")
    public ApiResponse<Map<String, Object>> syncProjectIndex(Authentication authentication, HttpServletRequest request) {
        Map<String, Object> result = projectSearchService.syncProjectIndex();
        operationLogService.log(
                "SETTING",
                authentication.getName(),
                "SYNC_PROJECT_INDEX",
                request.getRequestURI(),
                "index=" + result.get("index") + ",total=" + result.get("total"),
                200
        );
        return ApiResponse.success(result);
    }

    @GetMapping("/operation-log/page")
    public ApiResponse<Map<String, Object>> operationLogPage(@RequestParam(defaultValue = "1") long page,
                                                             @RequestParam(defaultValue = "10") long size,
                                                             @RequestParam(required = false) String moduleName,
                                                             @RequestParam(required = false) String operationType,
                                                             @RequestParam(required = false) String username,
                                                             @RequestParam(required = false) String keyword,
                                                             @RequestParam(required = false)
                                                             @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime startTime,
                                                             @RequestParam(required = false)
                                                             @DateTimeFormat(pattern = "yyyy-MM-dd HH:mm:ss") LocalDateTime endTime) {
        return ApiResponse.success(operationLogService.page(page, size, moduleName, operationType, username, keyword, startTime, endTime));
    }
}
