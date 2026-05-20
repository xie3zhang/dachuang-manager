package com.dachuang.manager.dto;

import jakarta.validation.constraints.NotBlank;

public class AdminProjectStatusRequest {

    @NotBlank(message = "目标状态不能为空")
    private String statusCode;

    private String remark;

    public String getStatusCode() {
        return statusCode;
    }

    public void setStatusCode(String statusCode) {
        this.statusCode = statusCode;
    }

    public String getRemark() {
        return remark;
    }

    public void setRemark(String remark) {
        this.remark = remark;
    }
}

