package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.baomidou.mybatisplus.extension.plugins.pagination.Page;
import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.dto.WorkflowConfigRequest;
import com.dachuang.manager.dto.WorkflowConfigVO;
import com.dachuang.manager.entity.BizWorkflowConfig;
import com.dachuang.manager.mapper.BizWorkflowConfigMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.LocalDateTime;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class WorkflowConfigService {

    private static final Map<String, String> BUILTIN_NODE_NAME_MAP = new LinkedHashMap<>();

    static {
        BUILTIN_NODE_NAME_MAP.put(WorkflowWindowService.PROJECT_APPLY_NODE, "项目申报窗口");
        BUILTIN_NODE_NAME_MAP.put(WorkflowWindowService.PROGRESS_REPORT_NODE, "进度报告窗口");
        BUILTIN_NODE_NAME_MAP.put(WorkflowWindowService.PROJECT_CHANGE_NODE, "变更申请窗口");
        BUILTIN_NODE_NAME_MAP.put(WorkflowWindowService.TEACHER_REVIEW_NODE, "教师评审窗口");
        BUILTIN_NODE_NAME_MAP.put(WorkflowWindowService.GUIDANCE_LOG_NODE, "指导日志窗口");
        BUILTIN_NODE_NAME_MAP.put(WorkflowWindowService.CLOSURE_SUBMIT_NODE, "结题与成果窗口");
        BUILTIN_NODE_NAME_MAP.put(WorkflowWindowService.TASK_BOOK_SUBMIT_NODE, "申报书提交窗口");
    }

    private final BizWorkflowConfigMapper workflowConfigMapper;

    public WorkflowConfigService(BizWorkflowConfigMapper workflowConfigMapper) {
        this.workflowConfigMapper = workflowConfigMapper;
    }

    public Map<String, Object> page(long pageNo, long pageSize, String nodeCode, String nodeName, Integer enabled) {
        LambdaQueryWrapper<BizWorkflowConfig> wrapper = new LambdaQueryWrapper<>();
        if (StringUtils.hasText(nodeCode)) {
            wrapper.like(BizWorkflowConfig::getNodeCode, nodeCode.trim());
        }
        if (StringUtils.hasText(nodeName)) {
            wrapper.like(BizWorkflowConfig::getNodeName, nodeName.trim());
        }
        if (enabled != null) {
            wrapper.eq(BizWorkflowConfig::getEnabled, enabled);
        }
        wrapper.orderByAsc(BizWorkflowConfig::getNodeCode);

        Page<BizWorkflowConfig> page = workflowConfigMapper.selectPage(new Page<>(pageNo, pageSize), wrapper);
        List<WorkflowConfigVO> list = page.getRecords().stream().map(this::toVO).collect(Collectors.toList());
        return Map.of(
                "list", list,
                "total", page.getTotal(),
                "page", page.getCurrent(),
                "size", page.getSize()
        );
    }

    @Transactional(rollbackFor = Exception.class)
    public WorkflowConfigVO create(WorkflowConfigRequest request) {
        validateRequest(request);
        String nodeCode = request.getNodeCode().trim().toUpperCase();
        BizWorkflowConfig existed = workflowConfigMapper.selectOne(new LambdaQueryWrapper<BizWorkflowConfig>()
                .eq(BizWorkflowConfig::getNodeCode, nodeCode)
                .last("limit 1"));
        if (existed != null) {
            throw new BusinessException("节点编码已存在");
        }

        BizWorkflowConfig config = new BizWorkflowConfig();
        config.setNodeCode(nodeCode);
        config.setNodeName(resolveNodeName(nodeCode, request.getNodeName().trim()));
        config.setStartTime(request.getStartTime());
        config.setEndTime(request.getEndTime());
        config.setEnabled(request.getEnabled());
        config.setRuleJson(normalizeRuleJson(request.getRuleJson()));
        config.setCreatedAt(LocalDateTime.now());
        config.setUpdatedAt(LocalDateTime.now());
        workflowConfigMapper.insert(config);
        return toVO(config);
    }

    @Transactional(rollbackFor = Exception.class)
    public WorkflowConfigVO update(Long id, WorkflowConfigRequest request) {
        validateRequest(request);
        BizWorkflowConfig config = getByIdOrThrow(id);
        String nodeCode = request.getNodeCode().trim().toUpperCase();
        BizWorkflowConfig duplicated = workflowConfigMapper.selectOne(new LambdaQueryWrapper<BizWorkflowConfig>()
                .eq(BizWorkflowConfig::getNodeCode, nodeCode)
                .ne(BizWorkflowConfig::getId, id)
                .last("limit 1"));
        if (duplicated != null) {
            throw new BusinessException("节点编码已存在");
        }

        config.setNodeCode(nodeCode);
        config.setNodeName(resolveNodeName(nodeCode, request.getNodeName().trim()));
        config.setStartTime(request.getStartTime());
        config.setEndTime(request.getEndTime());
        config.setEnabled(request.getEnabled());
        config.setRuleJson(normalizeRuleJson(request.getRuleJson()));
        config.setUpdatedAt(LocalDateTime.now());
        workflowConfigMapper.updateById(config);
        return toVO(config);
    }

    @Transactional(rollbackFor = Exception.class)
    public void delete(Long id) {
        BizWorkflowConfig config = getByIdOrThrow(id);
        workflowConfigMapper.deleteById(config.getId());
    }

    private void validateRequest(WorkflowConfigRequest request) {
        if (request.getEndTime().isBefore(request.getStartTime())) {
            throw new BusinessException("结束时间不能早于开始时间");
        }
    }

    private String normalizeRuleJson(String ruleJson) {
        return StringUtils.hasText(ruleJson) ? ruleJson.trim() : "{}";
    }

    private BizWorkflowConfig getByIdOrThrow(Long id) {
        BizWorkflowConfig config = workflowConfigMapper.selectById(id);
        if (config == null) {
            throw new BusinessException("流程节点不存在");
        }
        return config;
    }

    private WorkflowConfigVO toVO(BizWorkflowConfig item) {
        WorkflowConfigVO vo = new WorkflowConfigVO();
        vo.setId(item.getId());
        vo.setNodeCode(item.getNodeCode());
        vo.setNodeName(resolveNodeName(item.getNodeCode(), item.getNodeName()));
        vo.setStartTime(item.getStartTime());
        vo.setEndTime(item.getEndTime());
        vo.setEnabled(item.getEnabled());
        vo.setRuleJson(item.getRuleJson());
        vo.setCreatedAt(item.getCreatedAt());
        vo.setUpdatedAt(item.getUpdatedAt());
        return vo;
    }

    private String resolveNodeName(String nodeCode, String fallback) {
        if (!StringUtils.hasText(nodeCode)) {
            return fallback;
        }
        String name = BUILTIN_NODE_NAME_MAP.get(nodeCode.trim().toUpperCase());
        return StringUtils.hasText(name) ? name : fallback;
    }
}
