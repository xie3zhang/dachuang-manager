package com.dachuang.manager.dto;

import java.math.BigDecimal;
import java.util.List;

public class AdminDashboardOverviewVO {

    private long totalProjects;
    private long pendingTeacherReviews;
    private long totalUsers;
    private long unreadMessages;
    private BigDecimal totalFundUsage;
    private String closureRate;
    private List<DashboardCountVO> statusDistribution;

    public long getTotalProjects() {
        return totalProjects;
    }

    public void setTotalProjects(long totalProjects) {
        this.totalProjects = totalProjects;
    }

    public long getPendingTeacherReviews() {
        return pendingTeacherReviews;
    }

    public void setPendingTeacherReviews(long pendingTeacherReviews) {
        this.pendingTeacherReviews = pendingTeacherReviews;
    }

    public long getTotalUsers() {
        return totalUsers;
    }

    public void setTotalUsers(long totalUsers) {
        this.totalUsers = totalUsers;
    }

    public long getUnreadMessages() {
        return unreadMessages;
    }

    public void setUnreadMessages(long unreadMessages) {
        this.unreadMessages = unreadMessages;
    }

    public BigDecimal getTotalFundUsage() {
        return totalFundUsage;
    }

    public void setTotalFundUsage(BigDecimal totalFundUsage) {
        this.totalFundUsage = totalFundUsage;
    }

    public String getClosureRate() {
        return closureRate;
    }

    public void setClosureRate(String closureRate) {
        this.closureRate = closureRate;
    }

    public List<DashboardCountVO> getStatusDistribution() {
        return statusDistribution;
    }

    public void setStatusDistribution(List<DashboardCountVO> statusDistribution) {
        this.statusDistribution = statusDistribution;
    }
}
