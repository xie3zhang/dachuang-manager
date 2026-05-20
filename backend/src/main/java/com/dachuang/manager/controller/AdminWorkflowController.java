package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.WorkflowConfigRequest;
import com.dachuang.manager.dto.WorkflowConfigVO;
import com.dachuang.manager.service.OperationLogService;
import com.dachuang.manager.service.WorkflowConfigService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/admin/workflow")
public class AdminWorkflowController {

    private final WorkflowConfigService workflowConfigService;
    private final OperationLogService operationLogService;

    public AdminWorkflowController(WorkflowConfigService workflowConfigService, OperationLogService operationLogService) {
        this.workflowConfigService = workflowConfigService;
        this.operationLogService = operationLogService;
    }

    @GetMapping("/page")
    public ApiResponse<Map<String, Object>> page(@RequestParam(defaultValue = "1") long page,
                                                 @RequestParam(defaultValue = "10") long size,
                                                 @RequestParam(required = false) String nodeCode,
                                                 @RequestParam(required = false) String nodeName,
                                                 @RequestParam(required = false) Integer enabled) {
        return ApiResponse.success(workflowConfigService.page(page, size, nodeCode, nodeName, enabled));
    }

    @PostMapping
    public ApiResponse<WorkflowConfigVO> create(@Valid @RequestBody WorkflowConfigRequest request,
                                                Authentication authentication,
                                                HttpServletRequest servletRequest) {
        WorkflowConfigVO vo = workflowConfigService.create(request);
        operationLogService.log(
                "WORKFLOW",
                authentication.getName(),
                "CREATE_NODE",
                servletRequest.getRequestURI(),
                "nodeCode=" + request.getNodeCode(),
                200
        );
        return ApiResponse.success(vo);
    }

    @PutMapping("/{id}")
    public ApiResponse<WorkflowConfigVO> update(@PathVariable Long id,
                                                @Valid @RequestBody WorkflowConfigRequest request,
                                                Authentication authentication,
                                                HttpServletRequest servletRequest) {
        WorkflowConfigVO vo = workflowConfigService.update(id, request);
        operationLogService.log(
                "WORKFLOW",
                authentication.getName(),
                "UPDATE_NODE",
                servletRequest.getRequestURI(),
                "nodeId=" + id + ",nodeCode=" + request.getNodeCode(),
                200
        );
        return ApiResponse.success(vo);
    }

    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@PathVariable Long id,
                                    Authentication authentication,
                                    HttpServletRequest servletRequest) {
        workflowConfigService.delete(id);
        operationLogService.log(
                "WORKFLOW",
                authentication.getName(),
                "DELETE_NODE",
                servletRequest.getRequestURI(),
                "nodeId=" + id,
                200
        );
        return ApiResponse.success();
    }
}
