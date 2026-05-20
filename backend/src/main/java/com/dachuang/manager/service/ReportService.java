package com.dachuang.manager.service;

import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dachuang.manager.common.ProjectStatus;
import com.dachuang.manager.dto.ReportDimensionVO;
import com.dachuang.manager.dto.ReportOverviewVO;
import com.dachuang.manager.entity.BizProject;
import com.dachuang.manager.entity.BizProjectAchievement;
import com.dachuang.manager.entity.BizProjectFundUsage;
import com.dachuang.manager.mapper.BizProjectAchievementMapper;
import com.dachuang.manager.mapper.BizProjectFundUsageMapper;
import com.dachuang.manager.mapper.BizProjectMapper;
import org.apache.poi.ss.usermodel.Row;
import org.apache.poi.ss.usermodel.Sheet;
import org.apache.poi.xssf.usermodel.XSSFWorkbook;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class ReportService {

    private final BizProjectMapper projectMapper;
    private final BizProjectAchievementMapper achievementMapper;
    private final BizProjectFundUsageMapper fundUsageMapper;

    public ReportService(BizProjectMapper projectMapper,
                         BizProjectAchievementMapper achievementMapper,
                         BizProjectFundUsageMapper fundUsageMapper) {
        this.projectMapper = projectMapper;
        this.achievementMapper = achievementMapper;
        this.fundUsageMapper = fundUsageMapper;
    }

    public ReportOverviewVO overview(Integer year, String collegeName, String levelCode) {
        List<BizProject> projects = listFilteredProjects(year, collegeName, levelCode);
        Set<Long> projectIds = projects.stream().map(BizProject::getId).collect(Collectors.toSet());
        Map<Long, Long> awardCountMap = awardCountByProject(projectIds);
        Map<Long, BigDecimal> fundUsageMap = fundUsageByProject(projectIds);

        ReportOverviewVO vo = new ReportOverviewVO();
        vo.setTotalProjects(projects.size());
        vo.setClosedProjects(projects.stream().filter(p -> ProjectStatus.CLOSED.equals(p.getStatusCode())).count());
        vo.setClosureRate(rate(vo.getClosedProjects(), vo.getTotalProjects()));
        vo.setAwardCount(awardCountMap.values().stream().mapToLong(Long::longValue).sum());
        vo.setTotalFundUsage(fundUsageMap.values().stream().reduce(BigDecimal.ZERO, BigDecimal::add));

        vo.setByCollege(groupByDimension(projects, awardCountMap, fundUsageMap, p -> fallback(p.getCollegeName(), "未填写")));
        vo.setByYear(groupByDimension(projects, awardCountMap, fundUsageMap, p -> String.valueOf(p.getCreatedAt().getYear())));
        vo.setByLevel(groupByDimension(projects, awardCountMap, fundUsageMap, p -> fallback(p.getLevelCode(), "未填写")));
        return vo;
    }

    public byte[] exportOverviewExcel(Integer year, String collegeName, String levelCode) {
        ReportOverviewVO overview = overview(year, collegeName, levelCode);
        try (XSSFWorkbook workbook = new XSSFWorkbook();
             ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            writeSummarySheet(workbook, overview, year, collegeName, levelCode);
            writeDimensionSheet(workbook, "按学院统计", overview.getByCollege());
            writeDimensionSheet(workbook, "按年份统计", overview.getByYear());
            writeDimensionSheet(workbook, "按级别统计", overview.getByLevel());
            workbook.write(out);
            return out.toByteArray();
        } catch (IOException ex) {
            throw new RuntimeException("导出报表失败", ex);
        }
    }

    private void writeSummarySheet(XSSFWorkbook workbook, ReportOverviewVO overview, Integer year, String collegeName, String levelCode) {
        Sheet sheet = workbook.createSheet("统计总览");
        int rowIdx = 0;
        Row titleRow = sheet.createRow(rowIdx++);
        titleRow.createCell(0).setCellValue("大学生创新创业项目统计总览");

        Row filterRow = sheet.createRow(rowIdx++);
        filterRow.createCell(0).setCellValue("筛选条件");
        filterRow.createCell(1).setCellValue("年份=" + (year == null ? "全部" : year)
                + "，学院=" + (StringUtils.hasText(collegeName) ? collegeName : "全部")
                + "，级别=" + (StringUtils.hasText(levelCode) ? levelCode : "全部"));

        rowIdx++;
        Row header = sheet.createRow(rowIdx++);
        header.createCell(0).setCellValue("总项目数");
        header.createCell(1).setCellValue("已结题项目数");
        header.createCell(2).setCellValue("结题率");
        header.createCell(3).setCellValue("获奖成果数");
        header.createCell(4).setCellValue("经费使用总额");

        Row data = sheet.createRow(rowIdx);
        data.createCell(0).setCellValue(overview.getTotalProjects());
        data.createCell(1).setCellValue(overview.getClosedProjects());
        data.createCell(2).setCellValue(overview.getClosureRate());
        data.createCell(3).setCellValue(overview.getAwardCount());
        data.createCell(4).setCellValue(overview.getTotalFundUsage() == null ? "0.00" : overview.getTotalFundUsage().toPlainString());

        for (int i = 0; i <= 5; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private void writeDimensionSheet(XSSFWorkbook workbook, String name, List<ReportDimensionVO> rows) {
        Sheet sheet = workbook.createSheet(name);
        Row header = sheet.createRow(0);
        header.createCell(0).setCellValue("维度");
        header.createCell(1).setCellValue("项目总数");
        header.createCell(2).setCellValue("已结题数");
        header.createCell(3).setCellValue("结题率");
        header.createCell(4).setCellValue("获奖成果数");
        header.createCell(5).setCellValue("经费使用总额");

        int rowIdx = 1;
        for (ReportDimensionVO rowData : rows) {
            Row row = sheet.createRow(rowIdx++);
            row.createCell(0).setCellValue(rowData.getDimension());
            row.createCell(1).setCellValue(rowData.getTotalProjects());
            row.createCell(2).setCellValue(rowData.getClosedProjects());
            row.createCell(3).setCellValue(rowData.getClosureRate());
            row.createCell(4).setCellValue(rowData.getAwardCount());
            row.createCell(5).setCellValue(rowData.getFundUsageAmount() == null ? "0.00" : rowData.getFundUsageAmount().toPlainString());
        }

        for (int i = 0; i <= 5; i++) {
            sheet.autoSizeColumn(i);
        }
    }

    private List<BizProject> listFilteredProjects(Integer year, String collegeName, String levelCode) {
        LambdaQueryWrapper<BizProject> query = new LambdaQueryWrapper<>();
        if (year != null) {
            LocalDateTime start = LocalDateTime.of(year, 1, 1, 0, 0, 0);
            LocalDateTime end = start.plusYears(1);
            query.ge(BizProject::getCreatedAt, start).lt(BizProject::getCreatedAt, end);
        }
        if (StringUtils.hasText(collegeName)) {
            query.like(BizProject::getCollegeName, collegeName.trim());
        }
        if (StringUtils.hasText(levelCode)) {
            query.eq(BizProject::getLevelCode, levelCode.trim());
        }
        query.orderByDesc(BizProject::getCreatedAt);
        return projectMapper.selectList(query);
    }

    private Map<Long, Long> awardCountByProject(Set<Long> projectIds) {
        if (projectIds == null || projectIds.isEmpty()) {
            return Map.of();
        }
        List<BizProjectAchievement> awards = achievementMapper.selectList(new LambdaQueryWrapper<BizProjectAchievement>()
                .in(BizProjectAchievement::getProjectId, projectIds)
                .eq(BizProjectAchievement::getAchievementType, "AWARD"));
        Map<Long, Long> map = new HashMap<>();
        for (BizProjectAchievement award : awards) {
            map.put(award.getProjectId(), map.getOrDefault(award.getProjectId(), 0L) + 1L);
        }
        return map;
    }

    private Map<Long, BigDecimal> fundUsageByProject(Set<Long> projectIds) {
        if (projectIds == null || projectIds.isEmpty()) {
            return Map.of();
        }
        List<BizProjectFundUsage> usages = fundUsageMapper.selectList(new LambdaQueryWrapper<BizProjectFundUsage>()
                .in(BizProjectFundUsage::getProjectId, projectIds));
        Map<Long, BigDecimal> map = new HashMap<>();
        for (BizProjectFundUsage usage : usages) {
            BigDecimal amount = usage.getAmount() == null ? BigDecimal.ZERO : usage.getAmount();
            map.put(usage.getProjectId(), map.getOrDefault(usage.getProjectId(), BigDecimal.ZERO).add(amount));
        }
        return map;
    }

    private List<ReportDimensionVO> groupByDimension(List<BizProject> projects,
                                                     Map<Long, Long> awardCountMap,
                                                     Map<Long, BigDecimal> fundUsageMap,
                                                     Function<BizProject, String> keyFn) {
        Map<String, List<BizProject>> groupMap = projects.stream().collect(Collectors.groupingBy(keyFn));
        List<ReportDimensionVO> rows = new ArrayList<>();
        for (Map.Entry<String, List<BizProject>> entry : groupMap.entrySet()) {
            String key = entry.getKey();
            List<BizProject> items = entry.getValue();
            long total = items.size();
            long closed = items.stream().filter(p -> ProjectStatus.CLOSED.equals(p.getStatusCode())).count();
            long awardCount = items.stream()
                    .map(BizProject::getId)
                    .map(id -> awardCountMap.getOrDefault(id, 0L))
                    .mapToLong(Long::longValue)
                    .sum();
            BigDecimal fundAmount = items.stream()
                    .map(BizProject::getId)
                    .map(id -> fundUsageMap.getOrDefault(id, BigDecimal.ZERO))
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            ReportDimensionVO row = new ReportDimensionVO();
            row.setDimension(key);
            row.setTotalProjects(total);
            row.setClosedProjects(closed);
            row.setClosureRate(rate(closed, total));
            row.setAwardCount(awardCount);
            row.setFundUsageAmount(fundAmount);
            rows.add(row);
        }
        rows.sort(Comparator.comparing(ReportDimensionVO::getDimension));
        return rows;
    }

    private String rate(long numerator, long denominator) {
        if (denominator <= 0) {
            return "0.00%";
        }
        BigDecimal rate = BigDecimal.valueOf(numerator)
                .multiply(BigDecimal.valueOf(100))
                .divide(BigDecimal.valueOf(denominator), 2, RoundingMode.HALF_UP);
        return rate + "%";
    }

    private String fallback(String value, String defaultValue) {
        return StringUtils.hasText(value) ? value : defaultValue;
    }
}
