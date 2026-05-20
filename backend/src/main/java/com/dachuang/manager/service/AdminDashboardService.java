package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dachuang.manager.common.ProjectStatus;
import com.dachuang.manager.dto.AdminDashboardOverviewVO;
import com.dachuang.manager.dto.DashboardCountVO;
import com.dachuang.manager.entity.BizMessage;
import com.dachuang.manager.entity.BizProject;
import com.dachuang.manager.entity.BizProjectChange;
import com.dachuang.manager.entity.BizProjectClosure;
import com.dachuang.manager.entity.BizProjectFundUsage;
import com.dachuang.manager.entity.BizProjectProgress;
import com.dachuang.manager.entity.BizProjectTaskBook;
import com.dachuang.manager.mapper.BizMessageMapper;
import com.dachuang.manager.mapper.BizProjectChangeMapper;
import com.dachuang.manager.mapper.BizProjectClosureMapper;
import com.dachuang.manager.mapper.BizProjectFundUsageMapper;
import com.dachuang.manager.mapper.BizProjectMapper;
import com.dachuang.manager.mapper.BizProjectProgressMapper;
import com.dachuang.manager.mapper.BizProjectTaskBookMapper;
import com.dachuang.manager.mapper.SysUserMapper;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class AdminDashboardService {

    private final BizProjectMapper projectMapper;
    private final BizProjectProgressMapper progressMapper;
    private final BizProjectChangeMapper changeMapper;
    private final BizProjectTaskBookMapper taskBookMapper;
    private final BizProjectClosureMapper closureMapper;
    private final BizMessageMapper messageMapper;
    private final BizProjectFundUsageMapper fundUsageMapper;
    private final SysUserMapper userMapper;

    public AdminDashboardService(BizProjectMapper projectMapper,
                                 BizProjectProgressMapper progressMapper,
                                 BizProjectChangeMapper changeMapper,
                                 BizProjectTaskBookMapper taskBookMapper,
                                 BizProjectClosureMapper closureMapper,
                                 BizMessageMapper messageMapper,
                                 BizProjectFundUsageMapper fundUsageMapper,
                                 SysUserMapper userMapper) {
        this.projectMapper = projectMapper;
        this.progressMapper = progressMapper;
        this.changeMapper = changeMapper;
        this.taskBookMapper = taskBookMapper;
        this.closureMapper = closureMapper;
        this.messageMapper = messageMapper;
        this.fundUsageMapper = fundUsageMapper;
        this.userMapper = userMapper;
    }

    public AdminDashboardOverviewVO overview() {
        List<BizProject> projects = projectMapper.selectList(new LambdaQueryWrapper<BizProject>()
                .orderByDesc(BizProject::getCreatedAt));

        long totalProjects = projects.size();
        long closedProjects = projects.stream()
                .filter(item -> ProjectStatus.CLOSED.equals(item.getStatusCode()))
                .count();

        long pendingProgress = progressMapper.selectCount(new LambdaQueryWrapper<BizProjectProgress>()
                .eq(BizProjectProgress::getReviewStatus, "PENDING"));
        long pendingChange = changeMapper.selectCount(new LambdaQueryWrapper<BizProjectChange>()
                .eq(BizProjectChange::getReviewStatus, "PENDING"));
        long pendingTaskBook = taskBookMapper.selectCount(new LambdaQueryWrapper<BizProjectTaskBook>()
                .eq(BizProjectTaskBook::getReviewStatus, "PENDING"));
        long pendingClosure = closureMapper.selectCount(new LambdaQueryWrapper<BizProjectClosure>()
                .eq(BizProjectClosure::getReviewStatus, "PENDING"));

        long unreadMessages = messageMapper.selectCount(new LambdaQueryWrapper<BizMessage>()
                .eq(BizMessage::getReadFlag, 0));
        long totalUsers = userMapper.selectCount(null);

        BigDecimal totalFundUsage = fundUsageMapper.selectList(new LambdaQueryWrapper<BizProjectFundUsage>())
                .stream()
                .map(BizProjectFundUsage::getAmount)
                .filter(java.util.Objects::nonNull)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        List<DashboardCountVO> statusDistribution = buildStatusDistribution(projects);

        AdminDashboardOverviewVO vo = new AdminDashboardOverviewVO();
        vo.setTotalProjects(totalProjects);
        vo.setPendingTeacherReviews(pendingProgress + pendingChange + pendingTaskBook + pendingClosure);
        vo.setUnreadMessages(unreadMessages);
        vo.setTotalUsers(totalUsers);
        vo.setTotalFundUsage(totalFundUsage);
        vo.setClosureRate(rate(closedProjects, totalProjects));
        vo.setStatusDistribution(statusDistribution);
        return vo;
    }

    private List<DashboardCountVO> buildStatusDistribution(List<BizProject> projects) {
        Map<String, Long> countMap = projects.stream()
                .collect(Collectors.groupingBy(BizProject::getStatusCode, Collectors.counting()));
        List<DashboardCountVO> rows = new ArrayList<>();
        for (Map.Entry<String, Long> entry : countMap.entrySet()) {
            DashboardCountVO item = new DashboardCountVO();
            item.setName(entry.getKey());
            item.setValue(entry.getValue());
            rows.add(item);
        }
        rows.sort(Comparator.comparing(DashboardCountVO::getName));
        return rows;
    }

    private String rate(long numerator, long denominator) {
        if (denominator <= 0) {
            return "0.00%";
        }
        BigDecimal result = BigDecimal.valueOf(numerator)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(denominator), 2, RoundingMode.HALF_UP);
        return result + "%";
    }
}
