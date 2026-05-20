package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.service.FundUsageService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/fund-usage")
public class AdminFundUsageController {

    private final FundUsageService fundUsageService;

    public AdminFundUsageController(FundUsageService fundUsageService) {
        this.fundUsageService = fundUsageService;
    }

    @GetMapping("/page")
    public ApiResponse<Map<String, Object>> page(@RequestParam(defaultValue = "1") long page,
                                                 @RequestParam(defaultValue = "10") long size,
                                                 @RequestParam(required = false) Long projectId,
                                                 @RequestParam(required = false) String keyword) {
        return ApiResponse.success(fundUsageService.pageForAdmin(page, size, projectId, keyword));
    }
}
