package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.entity.BizWorkflowConfig;
import com.dachuang.manager.mapper.BizWorkflowConfigMapper;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;

@Service
public class WorkflowWindowService {

    public static final String PROJECT_APPLY_NODE = "PROJECT_APPLY";
    public static final String PROGRESS_REPORT_NODE = "PROGRESS_REPORT";
    public static final String PROJECT_CHANGE_NODE = "PROJECT_CHANGE";
    public static final String TEACHER_REVIEW_NODE = "TEACHER_REVIEW";
    public static final String GUIDANCE_LOG_NODE = "GUIDANCE_LOG";
    public static final String CLOSURE_SUBMIT_NODE = "CLOSURE_SUBMIT";
    public static final String TASK_BOOK_SUBMIT_NODE = "TASK_BOOK_SUBMIT";

    private final BizWorkflowConfigMapper workflowConfigMapper;

    public WorkflowWindowService(BizWorkflowConfigMapper workflowConfigMapper) {
        this.workflowConfigMapper = workflowConfigMapper;
    }

    public void ensureProjectApplyOpen() {
        ensureNodeOpen(PROJECT_APPLY_NODE, "申报");
    }

    public void ensureNodeOpen(String nodeCode, String nodeName) {
        BizWorkflowConfig config = workflowConfigMapper.selectOne(new LambdaQueryWrapper<BizWorkflowConfig>()
                .eq(BizWorkflowConfig::getNodeCode, nodeCode)
                .last("limit 1"));
        if (config == null || config.getEnabled() == null || config.getEnabled() != 1) {
            throw new BusinessException(nodeName + "通道未开放");
        }
        LocalDateTime now = LocalDateTime.now();
        if (config.getStartTime() == null || config.getEndTime() == null ||
                now.isBefore(config.getStartTime()) || now.isAfter(config.getEndTime())) {
            throw new BusinessException("当前不在" + nodeName + "时间窗口内");
        }
    }
}
