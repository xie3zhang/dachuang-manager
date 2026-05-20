package com.dachuang.manager.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;

public class TeacherReviewSubmitRequest {

    @NotBlank(message = "评审类型不能为空")
    private String reviewType;

    @NotNull(message = "目标ID不能为空")
    private Long targetId;

    @NotBlank(message = "评审结论不能为空")
    private String reviewResult;

    private String reviewComment;

    @DecimalMin(value = "0", inclusive = true, message = "结题评分范围应为0-100")
    @DecimalMax(value = "100", inclusive = true, message = "结题评分范围应为0-100")
    private BigDecimal finalScore;

    public String getReviewType() {
        return reviewType;
    }

    public void setReviewType(String reviewType) {
        this.reviewType = reviewType;
    }

    public Long getTargetId() {
        return targetId;
    }

    public void setTargetId(Long targetId) {
        this.targetId = targetId;
    }

    public String getReviewResult() {
        return reviewResult;
    }

    public void setReviewResult(String reviewResult) {
        this.reviewResult = reviewResult;
    }

    public String getReviewComment() {
        return reviewComment;
    }

    public void setReviewComment(String reviewComment) {
        this.reviewComment = reviewComment;
    }

    public BigDecimal getFinalScore() {
        return finalScore;
    }

    public void setFinalScore(BigDecimal finalScore) {
        this.finalScore = finalScore;
    }
}
