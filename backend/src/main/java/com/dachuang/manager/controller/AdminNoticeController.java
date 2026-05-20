package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.NoticePublishRequest;
import com.dachuang.manager.dto.NoticeVO;
import com.dachuang.manager.service.MessageService;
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
@RequestMapping("/api/admin/notice")
public class AdminNoticeController {

    private final MessageService messageService;

    public AdminNoticeController(MessageService messageService) {
        this.messageService = messageService;
    }

    @PostMapping
    public ApiResponse<NoticeVO> publish(@Valid @RequestBody NoticePublishRequest request, Authentication authentication) {
        return ApiResponse.success(messageService.publishNotice(authentication.getName(), request));
    }

    @GetMapping("/page")
    public ApiResponse<Map<String, Object>> page(@RequestParam(defaultValue = "1") long page,
                                                  @RequestParam(defaultValue = "10") long size,
                                                  @RequestParam(required = false) String targetRole) {
        return ApiResponse.success(messageService.pageNotices(page, size, targetRole));
    }
}
