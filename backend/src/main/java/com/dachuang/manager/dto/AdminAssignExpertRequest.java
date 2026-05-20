package com.dachuang.manager.dto;

import jakarta.validation.constraints.NotNull;

public class AdminAssignExpertRequest {

    @NotNull(message = "专家ID不能为空")
    private Long expertUserId;

    public Long getExpertUserId() {
        return expertUserId;
    }

    public void setExpertUserId(Long expertUserId) {
        this.expertUserId = expertUserId;
    }
}

