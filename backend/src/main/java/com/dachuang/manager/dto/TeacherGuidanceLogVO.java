package com.dachuang.manager.dto;

import java.time.LocalDateTime;

public class TeacherGuidanceLogVO {

    private Long id;
    private Long projectId;
    private String projectNo;
    private String projectName;
    private String content;
    private LocalDateTime guidanceDate;
    private LocalDateTime createdAt;

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public Long getProjectId() {
        return projectId;
    }

    public void setProjectId(Long projectId) {
        this.projectId = projectId;
    }

    public String getProjectNo() {
        return projectNo;
    }

    public void setProjectNo(String projectNo) {
        this.projectNo = projectNo;
    }

    public String getProjectName() {
        return projectName;
    }

    public void setProjectName(String projectName) {
        this.projectName = projectName;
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

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public void setCreatedAt(LocalDateTime createdAt) {
        this.createdAt = createdAt;
    }
}

