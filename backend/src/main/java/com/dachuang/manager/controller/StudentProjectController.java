package com.dachuang.manager.controller;

import com.dachuang.manager.common.ApiResponse;
import com.dachuang.manager.dto.ProjectApplyRequest;
import com.dachuang.manager.dto.ProjectDetailVO;
import com.dachuang.manager.dto.ProjectListItemVO;
import com.dachuang.manager.dto.ProjectOptionVO;
import com.dachuang.manager.service.ProjectService;
import jakarta.validation.Valid;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;
import java.util.List;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/student/project")
public class StudentProjectController {

    private final ProjectService projectService;

    public StudentProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @PostMapping("/apply")
    public ApiResponse<ProjectListItemVO> apply(@Valid @RequestBody ProjectApplyRequest request, Authentication authentication) {
        String username = authentication.getName();
        return ApiResponse.success(projectService.createByStudent(username, request));
    }

    @PutMapping("/{id}")
    public ApiResponse<ProjectListItemVO> update(@PathVariable Long id,
                                                 @Valid @RequestBody ProjectApplyRequest request,
                                                 Authentication authentication) {
        String username = authentication.getName();
        return ApiResponse.success(projectService.updateByStudent(username, id, request));
    }

    @GetMapping("/{id}")
    public ApiResponse<ProjectDetailVO> detail(@PathVariable Long id, Authentication authentication) {
        String username = authentication.getName();
        return ApiResponse.success(projectService.detailForStudent(username, id));
    }

    @GetMapping("/page")
    public ApiResponse<Map<String, Object>> page(@RequestParam(defaultValue = "1") long page,
                                                 @RequestParam(defaultValue = "10") long size,
                                                 @RequestParam(required = false) String keyword,
                                                 @RequestParam(required = false) String statusCode,
                                                 Authentication authentication) {
        String username = authentication.getName();
        return ApiResponse.success(projectService.pageForStudent(username, page, size, keyword, statusCode));
    }

    @GetMapping("/options")
    public ApiResponse<List<ProjectOptionVO>> options(Authentication authentication) {
        String username = authentication.getName();
        return ApiResponse.success(projectService.optionsForStudent(username));
    }

    @GetMapping("/{id}/export-word")
    public ResponseEntity<byte[]> exportWord(@PathVariable Long id, Authentication authentication) {
        byte[] content = projectService.exportApplyWordForStudent(authentication.getName(), id);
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
