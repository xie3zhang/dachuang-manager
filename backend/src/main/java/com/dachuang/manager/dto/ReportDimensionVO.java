package com.dachuang.manager.dto;

import java.math.BigDecimal;

public class ReportDimensionVO {

    private String dimension;
    private long totalProjects;
    private long closedProjects;
    private String closureRate;
    private long awardCount;
    private BigDecimal fundUsageAmount;

    public String getDimension() {
        return dimension;
    }

    public void setDimension(String dimension) {
        this.dimension = dimension;
    }

    public long getTotalProjects() {
        return totalProjects;
    }

    public void setTotalProjects(long totalProjects) {
        this.totalProjects = totalProjects;
    }

    public long getClosedProjects() {
        return closedProjects;
    }

    public void setClosedProjects(long closedProjects) {
        this.closedProjects = closedProjects;
    }

    public String getClosureRate() {
        return closureRate;
    }

    public void setClosureRate(String closureRate) {
        this.closureRate = closureRate;
    }

    public long getAwardCount() {
        return awardCount;
    }

    public void setAwardCount(long awardCount) {
        this.awardCount = awardCount;
    }

    public BigDecimal getFundUsageAmount() {
        return fundUsageAmount;
    }

    public void setFundUsageAmount(BigDecimal fundUsageAmount) {
        this.fundUsageAmount = fundUsageAmount;
    }
}
