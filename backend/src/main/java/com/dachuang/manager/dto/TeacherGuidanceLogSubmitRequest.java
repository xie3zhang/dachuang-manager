package com.dachuang.manager.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.time.LocalDateTime;

public class TeacherGuidanceLogSubmitRequest {

    @NotNull(message = "项目ID不能为空")
    private Long projectId;

    @NotBlank(message = "指导内容不能为空")
    private String content;

    @NotNull(message = "指导时间不能为空")
    private LocalDateTime guidanceDate;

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

    public LocalDateTime getGuidanceDate() {
        return guidanceDate;
    }

    public void setGuidanceDate(LocalDateTime guidanceDate) {
        this.guidanceDate = guidanceDate;
    }
}

