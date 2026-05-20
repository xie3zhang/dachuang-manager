package com.dachuang.manager.config;

import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.dto.MessageVO;
import com.dachuang.manager.entity.SysUser;
import com.dachuang.manager.service.MessageService;
import com.dachuang.manager.service.MessageSocketService;
import com.dachuang.manager.service.TokenBlacklistService;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Component;
import org.springframework.util.StringUtils;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import org.springframework.web.util.UriComponentsBuilder;

import java.util.Map;

@Component
public class ChatWebSocketHandler extends TextWebSocketHandler {

    private static final String SESSION_USER_ID_KEY = "userId";

    private final ObjectMapper objectMapper;
    private final JwtTokenProvider jwtTokenProvider;
    private final TokenBlacklistService tokenBlacklistService;
    private final MessageService messageService;
    private final MessageSocketService messageSocketService;

    public ChatWebSocketHandler(ObjectMapper objectMapper,
                                JwtTokenProvider jwtTokenProvider,
                                TokenBlacklistService tokenBlacklistService,
                                MessageService messageService,
                                MessageSocketService messageSocketService) {
        this.objectMapper = objectMapper;
        this.jwtTokenProvider = jwtTokenProvider;
        this.tokenBlacklistService = tokenBlacklistService;
        this.messageService = messageService;
        this.messageSocketService = messageSocketService;
    }

    @Override
    public void afterConnectionEstablished(WebSocketSession session) throws Exception {
        String token = resolveToken(session);
        if (!StringUtils.hasText(token) || !jwtTokenProvider.validate(token) || tokenBlacklistService.isBlacklisted(token)) {
            session.close(CloseStatus.NOT_ACCEPTABLE);
            return;
        }

        SysUser user = messageService.findEnabledUserByUsername(jwtTokenProvider.getUsername(token));
        if (user == null) {
            session.close(CloseStatus.NOT_ACCEPTABLE);
            return;
        }

        session.getAttributes().put(SESSION_USER_ID_KEY, user.getId());
        messageSocketService.register(user.getId(), session);
        messageSocketService.sendEvent(session, "UNREAD_COUNT", Map.of("count", messageService.unreadCountByUserId(user.getId())));
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        Long senderId = getSessionUserId(session);
        if (senderId == null) {
            return;
        }

        try {
            ChatSocketPayload payload = objectMapper.readValue(message.getPayload(), ChatSocketPayload.class);
            if (payload.getToUserId() == null || !StringUtils.hasText(payload.getContent())) {
                throw new BusinessException("聊天消息参数不完整");
            }
            MessageVO vo = messageService.sendChatMessage(senderId, payload.getToUserId(), payload.getProjectId(), payload.getContent());
            messageSocketService.sendEventToUser(senderId, "CHAT_MESSAGE", vo);
        } catch (Exception ex) {
            messageSocketService.sendEvent(session, "CHAT_ERROR", Map.of("message", ex.getMessage()));
        }
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        messageSocketService.unregister(getSessionUserId(session), session);
    }

    private String resolveToken(WebSocketSession session) {
        if (session.getUri() != null) {
            String token = UriComponentsBuilder.fromUri(session.getUri())
                    .build()
                    .getQueryParams()
                    .getFirst("token");
            if (StringUtils.hasText(token)) {
                return token;
            }
        }

        String authorization = session.getHandshakeHeaders().getFirst(HttpHeaders.AUTHORIZATION);
        if (StringUtils.hasText(authorization) && authorization.startsWith("Bearer ")) {
            return authorization.substring(7);
        }
        return "";
    }

    private Long getSessionUserId(WebSocketSession session) {
        Object value = session.getAttributes().get(SESSION_USER_ID_KEY);
        if (value instanceof Long longValue) {
            return longValue;
        }
        if (value instanceof Number number) {
            return number.longValue();
        }
        return null;
    }

    public static class ChatSocketPayload {
        private Long toUserId;
        private Long projectId;
        private String content;

        public Long getToUserId() {
            return toUserId;
        }

        public void setToUserId(Long toUserId) {
            this.toUserId = toUserId;
        }

        public Long getProjectId() {
            return projectId;
        }

        public void setProjectId(Long projectId) {
            this.projectId = projectId;
        }

        public String getContent() {
            return content;
        }

        public void setContent(String content) {
            this.content = content;
        }
    }
}
