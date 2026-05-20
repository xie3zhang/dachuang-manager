package com.dachuang.manager.dto;

import java.math.BigDecimal;
import java.util.List;

public class ReportOverviewVO {

    private long totalProjects;
    private long closedProjects;
    private String closureRate;
    private long awardCount;
    private BigDecimal totalFundUsage;
    private List<ReportDimensionVO> byCollege;
    private List<ReportDimensionVO> byYear;
    private List<ReportDimensionVO> byLevel;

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

    public BigDecimal getTotalFundUsage() {
        return totalFundUsage;
    }

    public void setTotalFundUsage(BigDecimal totalFundUsage) {
        this.totalFundUsage = totalFundUsage;
    }

    public List<ReportDimensionVO> getByCollege() {
        return byCollege;
    }

    public void setByCollege(List<ReportDimensionVO> byCollege) {
        this.byCollege = byCollege;
    }

    public List<ReportDimensionVO> getByYear() {
        return byYear;
    }

    public void setByYear(List<ReportDimensionVO> byYear) {
        this.byYear = byYear;
    }

    public List<ReportDimensionVO> getByLevel() {
        return byLevel;
    }

    public void setByLevel(List<ReportDimensionVO> byLevel) {
        this.byLevel = byLevel;
    }
}
