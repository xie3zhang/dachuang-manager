package com.dachuang.manager.dto;

import java.util.List;

public class ProjectDetailVO {

    private ProjectListItemVO project;
    private String applyContent;
    private String innovationPoint;
    private String expectedResult;
    private String filePath;
    private List<ProjectStatusLogVO> statusLogs;

    public ProjectListItemVO getProject() {
        return project;
    }

    public void setProject(ProjectListItemVO project) {
        this.project = project;
    }

    public String getApplyContent() {
        return applyContent;
    }

    public void setApplyContent(String applyContent) {
        this.applyContent = applyContent;
    }

    public String getInnovationPoint() {
        return innovationPoint;
    }

    public void setInnovationPoint(String innovationPoint) {
        this.innovationPoint = innovationPoint;
    }

    public String getExpectedResult() {
        return expectedResult;
    }

    public void setExpectedResult(String expectedResult) {
        this.expectedResult = expectedResult;
    }

    public String getFilePath() {
        return filePath;
    }

    public void setFilePath(String filePath) {
        this.filePath = filePath;
    }

    public List<ProjectStatusLogVO> getStatusLogs() {
        return statusLogs;
    }

    public void setStatusLogs(List<ProjectStatusLogVO> statusLogs) {
        this.statusLogs = statusLogs;
    }
}

