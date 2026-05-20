package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.dto.ChatContactVO;
import com.dachuang.manager.dto.MessageVO;
import com.dachuang.manager.dto.NoticePublishRequest;
import com.dachuang.manager.dto.NoticeVO;
import com.dachuang.manager.entity.BizMessage;
import com.dachuang.manager.entity.SysNotice;
import com.dachuang.manager.entity.SysUser;
import com.dachuang.manager.mapper.BizMessageMapper;
import com.dachuang.manager.mapper.SysNoticeMapper;
import com.dachuang.manager.mapper.SysUserMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class MessageService {

    public static final String MSG_TYPE_CHAT = "CHAT";
    public static final String MSG_TYPE_NOTICE = "NOTICE";

    private final BizMessageMapper messageMapper;
    private final SysUserMapper sysUserMapper;
    private final SysNoticeMapper sysNoticeMapper;
    private final MessageSocketService messageSocketService;

    public MessageService(BizMessageMapper messageMapper,
                          SysUserMapper sysUserMapper,
                          SysNoticeMapper sysNoticeMapper,
                          MessageSocketService messageSocketService) {
        this.messageMapper = messageMapper;
        this.sysUserMapper = sysUserMapper;
        this.sysNoticeMapper = sysNoticeMapper;
        this.messageSocketService = messageSocketService;
    }

    @Transactional(rollbackFor = Exception.class)
    public MessageVO sendMessage(Long senderId, Long receiverId, Long projectId, String msgType, String content) {
        if (receiverId == null || !StringUtils.hasText(content)) {
            return null;
        }
        SysUser receiver = findEnabledUserById(receiverId);
        if (receiver == null) {
            return null;
        }
        if (senderId != null && findEnabledUserById(senderId) == null) {
            senderId = null;
        }

        BizMessage message = new BizMessage();
        message.setSenderId(senderId);
        message.setReceiverId(receiverId);
        message.setProjectId(projectId);
        message.setMsgType(StringUtils.hasText(msgType) ? msgType.trim().toUpperCase() : "SYSTEM");
        message.setContent(content.trim());
        message.setReadFlag(0);
        message.setCreatedAt(LocalDateTime.now());
        messageMapper.insert(message);

        Map<Long, String> senderNameMap = mapUsernames(senderId == null ? Set.of() : Set.of(senderId));
        MessageVO vo = toVO(message, senderNameMap);
        pushMessageEvent(vo);
        return vo;
    }

    @Transactional(rollbackFor = Exception.class)
    public MessageVO sendChatMessage(String senderUsername, Long toUserId, Long projectId, String content) {
        SysUser sender = getUserByUsernameOrThrow(senderUsername);
        return sendChatMessage(sender.getId(), toUserId, projectId, content);
    }

    @Transactional(rollbackFor = Exception.class)
    public MessageVO sendChatMessage(Long senderId, Long toUserId, Long projectId, String content) {
        if (!StringUtils.hasText(content)) {
            throw new BusinessException("消息内容不能为空");
        }
        SysUser sender = findEnabledUserById(senderId);
        if (sender == null) {
            throw new BusinessException("发送用户不存在");
        }
        SysUser receiver = findEnabledUserById(toUserId);
        if (receiver == null) {
            throw new BusinessException("接收用户不存在");
        }
        MessageVO sent = sendMessage(senderId, toUserId, projectId, MSG_TYPE_CHAT, content.trim());
        if (sent == null) {
            throw new BusinessException("聊天消息发送失败");
        }
        return sent;
    }

    public Map<String, Object> pageMessages(String username, long pageNo, long pageSize, Integer readFlag) {
        SysUser receiver = getUserByUsernameOrThrow(username);
        LambdaQueryWrapper<BizMessage> wrapper = new LambdaQueryWrapper<BizMessage>()
                .eq(BizMessage::getReceiverId, receiver.getId());
        if (readFlag != null) {
            wrapper.eq(BizMessage::getReadFlag, readFlag);
        }
        wrapper.orderByDesc(BizMessage::getCreatedAt);

        Page<BizMessage> page = messageMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);
        Set<Long> senderIds = page.getRecords().stream()
                .map(BizMessage::getSenderId)
                .filter(id -> id != null)
                .collect(Collectors.toSet());
        Map<Long, String> senderNameMap = mapUsernames(senderIds);
        List<MessageVO> list = page.getRecords().stream()
                .map(item -> toVO(item, senderNameMap))
                .collect(Collectors.toList());
        return Map.of(
                "list", list,
                "total", page.getTotal(),
                "page", page.getCurrent(),
                "size", page.getSize()
        );
    }

    public Map<String, Object> pageChatHistory(String username, Long peerUserId, long pageNo, long pageSize) {
        SysUser currentUser = getUserByUsernameOrThrow(username);
        SysUser peerUser = findEnabledUserById(peerUserId);
        if (peerUser == null) {
            throw new BusinessException("聊天对象不存在");
        }

        LambdaQueryWrapper<BizMessage> wrapper = new LambdaQueryWrapper<BizMessage>()
                .eq(BizMessage::getMsgType, MSG_TYPE_CHAT)
                .and(i -> i
                        .and(j -> j.eq(BizMessage::getSenderId, currentUser.getId()).eq(BizMessage::getReceiverId, peerUserId))
                        .or(j -> j.eq(BizMessage::getSenderId, peerUserId).eq(BizMessage::getReceiverId, currentUser.getId()))
                )
                .orderByDesc(BizMessage::getCreatedAt);
        Page<BizMessage> page = messageMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);
        Set<Long> senderIds = page.getRecords().stream()
                .map(BizMessage::getSenderId)
                .filter(id -> id != null)
                .collect(Collectors.toSet());
        Map<Long, String> senderNameMap = mapUsernames(senderIds);
        List<MessageVO> list = page.getRecords().stream()
                .map(item -> toVO(item, senderNameMap))
                .collect(Collectors.toList());
        return Map.of(
                "list", list,
                "total", page.getTotal(),
                "page", page.getCurrent(),
                "size", page.getSize()
        );
    }

    public List<ChatContactVO> listChatContacts(String username) {
        SysUser user = getUserByUsernameOrThrow(username);
        Set<String> targetRoles = resolveChatTargetRoles(user.getRoleCode());
        LambdaQueryWrapper<SysUser> wrapper = new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getStatus, 1)
                .ne(SysUser::getId, user.getId());
        if (!targetRoles.isEmpty()) {
            wrapper.in(SysUser::getRoleCode, targetRoles);
        }
        wrapper.orderByAsc(SysUser::getRoleCode).orderByAsc(SysUser::getUsername);
        List<SysUser> users = sysUserMapper.selectList(wrapper);
        List<ChatContactVO> list = new ArrayList<>(users.size());
        for (SysUser item : users) {
            ChatContactVO vo = new ChatContactVO();
            vo.setUserId(item.getId());
            vo.setUsername(item.getUsername());
            vo.setRoleCode(item.getRoleCode());
            list.add(vo);
        }
        return list;
    }

    @Transactional(rollbackFor = Exception.class)
    public void readMessage(String username, Long messageId) {
        SysUser user = getUserByUsernameOrThrow(username);
        BizMessage message = messageMapper.selectById(messageId);
        if (message == null) {
            throw new BusinessException("消息不存在");
        }
        if (!user.getId().equals(message.getReceiverId())) {
            throw new BusinessException("无权操作该消息");
        }
        if (message.getReadFlag() != null && message.getReadFlag() == 1) {
            return;
        }
        message.setReadFlag(1);
        messageMapper.updateById(message);
        pushUnreadCount(user.getId());
    }

    public long unreadCount(String username) {
        SysUser user = getUserByUsernameOrThrow(username);
        return unreadCountByUserId(user.getId());
    }

    public long unreadCountByUserId(Long userId) {
        if (userId == null) {
            return 0L;
        }
        return messageMapper.selectCount(new LambdaQueryWrapper<BizMessage>()
                .eq(BizMessage::getReceiverId, userId)
                .eq(BizMessage::getReadFlag, 0));
    }

    @Transactional(rollbackFor = Exception.class)
    public NoticeVO publishNotice(String adminUsername, NoticePublishRequest request) {
        SysUser admin = getUserByUsernameOrThrow(adminUsername);
        String targetRole = normalizeTargetRole(request.getTargetRole());

        SysNotice notice = new SysNotice();
        notice.setTitle(request.getTitle().trim());
        notice.setContent(request.getContent().trim());
        notice.setTargetRole(targetRole);
        notice.setPublisherId(admin.getId());
        notice.setCreatedAt(LocalDateTime.now());
        notice.setUpdatedAt(LocalDateTime.now());
        sysNoticeMapper.insert(notice);

        List<SysUser> receivers = listNoticeReceivers(admin.getId(), targetRole);
        String noticeText = "【公告】" + notice.getTitle() + "\n" + notice.getContent();
        for (SysUser receiver : receivers) {
            sendMessage(admin.getId(), receiver.getId(), null, MSG_TYPE_NOTICE, noticeText);
        }
        return toNoticeVO(notice, admin.getUsername());
    }

    public Map<String, Object> pageNotices(long pageNo, long pageSize, String targetRole) {
        LambdaQueryWrapper<SysNotice> wrapper = new LambdaQueryWrapper<SysNotice>();
        String normalizedRole = normalizeTargetRole(targetRole);
        if (!"ALL".equals(normalizedRole)) {
            wrapper.eq(SysNotice::getTargetRole, normalizedRole);
        }
        wrapper.orderByDesc(SysNotice::getCreatedAt);
        Page<SysNotice> page = sysNoticeMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);

        Set<Long> publisherIds = page.getRecords().stream().map(SysNotice::getPublisherId).collect(Collectors.toSet());
        Map<Long, String> publisherMap = mapUsernames(publisherIds);
        List<NoticeVO> list = page.getRecords().stream()
                .map(item -> toNoticeVO(item, publisherMap.getOrDefault(item.getPublisherId(), "")))
                .collect(Collectors.toList());
        return Map.of(
                "list", list,
                "total", page.getTotal(),
                "page", page.getCurrent(),
                "size", page.getSize()
        );
    }

    public SysUser findEnabledUserByUsername(String username) {
        if (!StringUtils.hasText(username)) {
            return null;
        }
        return sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getUsername, username)
                .eq(SysUser::getStatus, 1)
                .last("limit 1"));
    }

    private void pushMessageEvent(MessageVO messageVO) {
        messageSocketService.sendEventToUser(messageVO.getReceiverId(), "MESSAGE", messageVO);
        if (MSG_TYPE_CHAT.equals(messageVO.getMsgType())) {
            messageSocketService.sendEventToUser(messageVO.getReceiverId(), "CHAT_MESSAGE", messageVO);
        }
        pushUnreadCount(messageVO.getReceiverId());
    }

    private void pushUnreadCount(Long userId) {
        messageSocketService.sendEventToUser(userId, "UNREAD_COUNT", Map.of("count", unreadCountByUserId(userId)));
    }

    private List<SysUser> listNoticeReceivers(Long publisherId, String targetRole) {
        LambdaQueryWrapper<SysUser> query = new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getStatus, 1)
                .ne(SysUser::getId, publisherId);
        if (!"ALL".equals(targetRole)) {
            query.eq(SysUser::getRoleCode, targetRole);
        }
        return sysUserMapper.selectList(query);
    }

    private String normalizeTargetRole(String targetRole) {
        if (!StringUtils.hasText(targetRole)) {
            return "ALL";
        }
        String value = targetRole.trim();
        if ("ALL".equalsIgnoreCase(value)) {
            return "ALL";
        }
        if ("student".equals(value) || "teacher".equals(value) || "admin".equals(value)) {
            return value;
        }
        throw new BusinessException("公告接收角色非法");
    }

    private Set<String> resolveChatTargetRoles(String roleCode) {
        if (!StringUtils.hasText(roleCode)) {
            return Set.of();
        }
        if ("student".equals(roleCode)) {
            return Set.of("teacher", "admin");
        }
        if ("teacher".equals(roleCode)) {
            return Set.of("student", "admin");
        }
        if ("admin".equals(roleCode)) {
            return Set.of("student", "teacher", "admin");
        }
        return Set.of();
    }

    private SysUser getUserByUsernameOrThrow(String username) {
        SysUser user = findEnabledUserByUsername(username);
        if (user == null) {
            throw new BusinessException("用户不存在");
        }
        return user;
    }

    private SysUser findEnabledUserById(Long id) {
        if (id == null) {
            return null;
        }
        return sysUserMapper.selectOne(new LambdaQueryWrapper<SysUser>()
                .eq(SysUser::getId, id)
                .eq(SysUser::getStatus, 1)
                .last("limit 1"));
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

    private MessageVO toVO(BizMessage item, Map<Long, String> senderNameMap) {
        MessageVO vo = new MessageVO();
        vo.setId(item.getId());
        vo.setSenderId(item.getSenderId());
        vo.setSenderUsername(senderNameMap.getOrDefault(item.getSenderId(), ""));
        vo.setReceiverId(item.getReceiverId());
        vo.setMsgType(item.getMsgType());
        vo.setProjectId(item.getProjectId());
        vo.setContent(item.getContent());
        vo.setReadFlag(item.getReadFlag());
        vo.setCreatedAt(item.getCreatedAt());
        return vo;
    }

    private NoticeVO toNoticeVO(SysNotice item, String publisherUsername) {
        NoticeVO vo = new NoticeVO();
        vo.setId(item.getId());
        vo.setTitle(item.getTitle());
        vo.setContent(item.getContent());
        vo.setTargetRole(item.getTargetRole());
        vo.setPublisherId(item.getPublisherId());
        vo.setPublisherUsername(publisherUsername);
        vo.setCreatedAt(item.getCreatedAt());
        return vo;
    }
}
