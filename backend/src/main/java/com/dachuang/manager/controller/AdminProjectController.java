package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.AdminAssignExpertRequest;
import com.dachuang.manager.dto.AdminProjectStatusRequest;
import com.dachuang.manager.dto.ProjectDetailVO;
import com.dachuang.manager.dto.ProjectListItemVO;
import com.dachuang.manager.service.OperationLogService;
import com.dachuang.manager.service.ProjectService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/admin/project")
public class AdminProjectController {

    private final ProjectService projectService;
    private final OperationLogService operationLogService;

    public AdminProjectController(ProjectService projectService, OperationLogService operationLogService) {
        this.projectService = projectService;
        this.operationLogService = operationLogService;
    }

    @GetMapping("/page")
    public ApiResponse<Map<String, Object>> page(@RequestParam(defaultValue = "1") long page,
                                                 @RequestParam(defaultValue = "10") long size,
                                                 @RequestParam(required = false) String keyword,
                                                 @RequestParam(required = false) String statusCode) {
        return ApiResponse.success(projectService.pageForAdmin(page, size, keyword, statusCode));
    }

    @GetMapping("/{id}")
    public ApiResponse<ProjectDetailVO> detail(@PathVariable Long id) {
        return ApiResponse.success(projectService.detailForAdmin(id));
    }

    @PutMapping("/{id}/status")
    public ApiResponse<ProjectListItemVO> updateStatus(@PathVariable Long id,
                                                       @Valid @RequestBody AdminProjectStatusRequest request,
                                                       Authentication authentication,
                                                       HttpServletRequest servletRequest) {
        String username = authentication.getName();
        ProjectListItemVO updated = projectService.updateStatus(username, id, request);
        operationLogService.logProjectManagement(
                username,
                "CHANGE_STATUS",
                servletRequest.getRequestURI(),
                "projectId=" + id + ",status=" + request.getStatusCode(),
                200
        );
        return ApiResponse.success(updated);
    }

    @PutMapping("/{id}/assign-expert")
    public ApiResponse<ProjectListItemVO> assignExpert(@PathVariable Long id,
                                                       @Valid @RequestBody AdminAssignExpertRequest request,
                                                       Authentication authentication,
                                                       HttpServletRequest servletRequest) {
        String username = authentication.getName();
        ProjectListItemVO updated = projectService.assignExpert(username, id, request);
        operationLogService.logProjectManagement(
                username,
                "ASSIGN_EXPERT",
                servletRequest.getRequestURI(),
                "projectId=" + id + ",expertUserId=" + request.getExpertUserId(),
                200
        );
        return ApiResponse.success(updated);
    }

    @GetMapping("/{id}/export-word")
    public ResponseEntity<byte[]> exportWord(@PathVariable Long id, Authentication authentication, HttpServletRequest request) {
        byte[] content = projectService.exportApplyWordForAdmin(id);
        operationLogService.logProjectManagement(
                authentication.getName(),
                "EXPORT_WORD",
                request.getRequestURI(),
                "projectId=" + id,
                200
        );
        String fileName = "project-apply-" + id + ".docx";
        ContentDisposition disposition = ContentDisposition.attachment()
                .filename(fileName, StandardCharsets.UTF_8)
                .build();
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, disposition.toString())
                .contentType(MediaType.parseMediaType("application/vnd.openxmlformats-officedocument.wordprocessingml.document"))
                .body(content);
    }
}
