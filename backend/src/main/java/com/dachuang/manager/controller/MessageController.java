package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.ChatContactVO;
import com.dachuang.manager.dto.ChatSendRequest;
import com.dachuang.manager.dto.MessageVO;
import com.dachuang.manager.service.MessageService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/message")
public class MessageController {

    private final MessageService messageService;

    public MessageController(MessageService messageService) {
        this.messageService = messageService;
    }

    @GetMapping("/page")
    public ApiResponse<Map<String, Object>> page(@RequestParam(defaultValue = "1") long page,
                                                 @RequestParam(defaultValue = "10") long size,
                                                 @RequestParam(required = false) Integer readFlag,
                                                 Authentication authentication) {
        return ApiResponse.success(messageService.pageMessages(authentication.getName(), page, size, readFlag));
    }

    @PutMapping("/{id}/read")
    public ApiResponse<Void> read(@PathVariable Long id, Authentication authentication) {
        messageService.readMessage(authentication.getName(), id);
        return ApiResponse.success();
    }

    @GetMapping("/unread/count")
    public ApiResponse<Map<String, Long>> unreadCount(Authentication authentication) {
        return ApiResponse.success(Map.of("count", messageService.unreadCount(authentication.getName())));
    }

    @GetMapping("/chat/contacts")
    public ApiResponse<List<ChatContactVO>> chatContacts(Authentication authentication) {
        return ApiResponse.success(messageService.listChatContacts(authentication.getName()));
    }

    @GetMapping("/chat/history")
    public ApiResponse<Map<String, Object>> chatHistory(@RequestParam Long peerUserId,
                                                        @RequestParam(defaultValue = "1") long page,
                                                        @RequestParam(defaultValue = "20") long size,
                                                        Authentication authentication) {
        return ApiResponse.success(messageService.pageChatHistory(authentication.getName(), peerUserId, page, size));
    }

    @PostMapping("/chat/send")
    public ApiResponse<MessageVO> sendChat(@Valid @RequestBody ChatSendRequest request, Authentication authentication) {
        MessageVO vo = messageService.sendChatMessage(authentication.getName(), request.getToUserId(), request.getProjectId(), request.getContent());
        return ApiResponse.success(vo);
    }
}
