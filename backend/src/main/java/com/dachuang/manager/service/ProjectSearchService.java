package com.dachuang.manager.service;

import co.elastic.clients.elasticsearch.ElasticsearchClient;
import co.elastic.clients.elasticsearch._types.query_dsl.Query;
import co.elastic.clients.elasticsearch.core.SearchResponse;
import com.baomidou.mybatisplus.core.conditions.query.LambdaQueryWrapper;
import com.dachuang.manager.common.BusinessException;
import com.dachuang.manager.dto.ProjectSearchItemVO;
import com.dachuang.manager.entity.BizProject;
import com.dachuang.manager.entity.BizProjectApply;
import com.dachuang.manager.entity.SysUser;
import com.dachuang.manager.mapper.BizProjectApplyMapper;
import com.dachuang.manager.mapper.BizProjectMapper;
import com.dachuang.manager.mapper.SysUserMapper;
import org.springframework.beans.factory.ObjectProvider;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.IOException;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class ProjectSearchService {

    private final ObjectProvider<ElasticsearchClient> elasticsearchClientProvider;
    private final BizProjectMapper projectMapper;
    private final BizProjectApplyMapper projectApplyMapper;
    private final SysUserMapper sysUserMapper;
    private final String projectIndex;

    public ProjectSearchService(ObjectProvider<ElasticsearchClient> elasticsearchClientProvider,
                                BizProjectMapper projectMapper,
                                BizProjectApplyMapper projectApplyMapper,
                                SysUserMapper sysUserMapper,
                                @Value("${app.search.project-index:biz_project_index}") String projectIndex) {
        this.elasticsearchClientProvider = elasticsearchClientProvider;
        this.projectMapper = projectMapper;
        this.projectApplyMapper = projectApplyMapper;
        this.sysUserMapper = sysUserMapper;
        this.projectIndex = projectIndex;
    }

    public Map<String, Object> search(long pageNo,
                                      long pageSize,
                                      String projectName,
                                      String leaderUsername,
                                      String collegeName,
                                      String keyword) {
        Map<String, Object> esResult = searchByEs(pageNo, pageSize, projectName, leaderUsername, collegeName, keyword);
        if (esResult != null) {
            return esResult;
        }
        return searchByDb(pageNo, pageSize, projectName, leaderUsername, collegeName, keyword);
    }

    public Map<String, Object> syncProjectIndex() {
        ElasticsearchClient client = elasticsearchClientProvider.getIfAvailable();
        if (client == null) {
            throw new BusinessException("ES客户端不可用");
        }
        try {
            Boolean indexExists = client.indices().exists(e -> e.index(projectIndex)).value();
            if (Boolean.TRUE.equals(indexExists)) {
                client.indices().delete(d -> d.index(projectIndex));
            }
            client.indices().create(c -> c.index(projectIndex));

            List<BizProject> projects = projectMapper.selectList(new LambdaQueryWrapper<BizProject>()
                    .orderByDesc(BizProject::getCreatedAt));
            if (projects.isEmpty()) {
                return Map.of("index", projectIndex, "total", 0);
            }
            Set<Long> leaderIds = projects.stream().map(BizProject::getLeaderUserId).collect(Collectors.toSet());
            Map<Long, String> leaderMap = sysUserMapper.selectBatchIds(leaderIds).stream()
                    .collect(Collectors.toMap(SysUser::getId, SysUser::getUsername));
            Map<Long, BizProjectApply> applyMap = mapApplyByProjectIds(projects.stream().map(BizProject::getId).collect(Collectors.toSet()));

            for (BizProject project : projects) {
                ProjectIndexDocument document = toDocument(project, leaderMap.get(project.getLeaderUserId()), applyMap.get(project.getId()));
                client.index(i -> i.index(projectIndex).id(String.valueOf(document.getId())).document(document));
            }
            client.indices().refresh(r -> r.index(projectIndex));
            return Map.of("index", projectIndex, "total", projects.size());
        } catch (IOException ex) {
            throw new BusinessException("同步项目索引失败：" + ex.getMessage());
        }
    }

    private Map<String, Object> searchByEs(long pageNo,
                                           long pageSize,
                                           String projectName,
                                           String leaderUsername,
                                           String collegeName,
                                           String keyword) {
        ElasticsearchClient client = elasticsearchClientProvider.getIfAvailable();
        if (client == null) {
            return null;
        }
        try {
            Boolean indexExists = client.indices().exists(e -> e.index(projectIndex)).value();
            if (!Boolean.TRUE.equals(indexExists)) {
                return null;
            }

            List<Query> must = new ArrayList<>();
            if (StringUtils.hasText(projectName)) {
                must.add(Query.of(q -> q.match(m -> m.field("projectName").query(projectName.trim()))));
            }
            if (StringUtils.hasText(leaderUsername)) {
                must.add(Query.of(q -> q.match(m -> m.field("leaderUsername").query(leaderUsername.trim()))));
            }
            if (StringUtils.hasText(collegeName)) {
                must.add(Query.of(q -> q.match(m -> m.field("collegeName").query(collegeName.trim()))));
            }
            if (StringUtils.hasText(keyword)) {
                must.add(Query.of(q -> q.multiMatch(m -> m.query(keyword.trim())
                        .fields("projectName", "projectNo", "collegeName", "leaderUsername",
                                "applyContent", "innovationPoint", "expectedResult"))));
            }

            int from = (int) Math.max(0, (pageNo - 1) * pageSize);
            SearchResponse<ProjectIndexDocument> response = client.search(s -> {
                s.index(projectIndex);
                s.from(from);
                s.size((int) pageSize);
                if (must.isEmpty()) {
                    s.query(q -> q.matchAll(m -> m));
                } else {
                    s.query(q -> q.bool(b -> b.must(must)));
                }
                return s;
            }, ProjectIndexDocument.class);

            long total = response.hits().total() == null ? response.hits().hits().size() : response.hits().total().value();
            List<ProjectSearchItemVO> list = response.hits().hits().stream()
                    .map(hit -> toVO(hit.source()))
                    .filter(item -> item != null)
                    .collect(Collectors.toList());
            return Map.of(
                    "list", list,
                    "total", total,
                    "page", pageNo,
                    "size", pageSize,
                    "engine", "ES"
            );
        } catch (Exception ignored) {
            return null;
        }
    }

    private Map<String, Object> searchByDb(long pageNo,
                                           long pageSize,
                                           String projectName,
                                           String leaderUsername,
                                           String collegeName,
                                           String keyword) {
        List<BizProject> projects = projectMapper.selectList(new LambdaQueryWrapper<BizProject>()
                .orderByDesc(BizProject::getCreatedAt));
        if (projects.isEmpty()) {
            return Map.of("list", List.of(), "total", 0, "page", pageNo, "size", pageSize, "engine", "DB");
        }

        Set<Long> leaderIds = projects.stream().map(BizProject::getLeaderUserId).collect(Collectors.toSet());
        Map<Long, String> leaderMap = sysUserMapper.selectBatchIds(leaderIds).stream()
                .collect(Collectors.toMap(SysUser::getId, SysUser::getUsername));
        Map<Long, BizProjectApply> applyMap = mapApplyByProjectIds(projects.stream().map(BizProject::getId).collect(Collectors.toSet()));

        List<BizProject> filtered = projects.stream()
                .filter(item -> matchContains(item.getProjectName(), projectName))
                .filter(item -> matchContains(item.getCollegeName(), collegeName))
                .filter(item -> matchContains(leaderMap.get(item.getLeaderUserId()), leaderUsername))
                .filter(item -> matchKeyword(item, leaderMap.get(item.getLeaderUserId()), applyMap.get(item.getId()), keyword))
                .sorted(Comparator.comparing(BizProject::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder())))
                .collect(Collectors.toList());

        long total = filtered.size();
        int from = (int) Math.max(0, (pageNo - 1) * pageSize);
        int to = Math.min(from + (int) pageSize, filtered.size());
        List<ProjectSearchItemVO> list = from >= filtered.size() ? List.of() : filtered.subList(from, to).stream()
                .map(item -> toVO(item, leaderMap.get(item.getLeaderUserId()), keyword, applyMap.get(item.getId())))
                .collect(Collectors.toList());

        return Map.of(
                "list", list,
                "total", total,
                "page", pageNo,
                "size", pageSize,
                "engine", "DB"
        );
    }

    private Map<Long, BizProjectApply> mapApplyByProjectIds(Set<Long> projectIds) {
        if (projectIds == null || projectIds.isEmpty()) {
            return Map.of();
        }
        List<BizProjectApply> applies = projectApplyMapper.selectList(new LambdaQueryWrapper<BizProjectApply>()
                .in(BizProjectApply::getProjectId, projectIds));
        Map<Long, BizProjectApply> map = new HashMap<>();
        for (BizProjectApply apply : applies) {
            map.put(apply.getProjectId(), apply);
        }
        return map;
    }

    private boolean matchContains(String field, String keyword) {
        if (!StringUtils.hasText(keyword)) {
            return true;
        }
        return containsIgnoreCase(field, keyword.trim());
    }

    private boolean matchKeyword(BizProject project, String leaderUsername, BizProjectApply apply, String keyword) {
        if (!StringUtils.hasText(keyword)) {
            return true;
        }
        String key = keyword.trim();
        return containsIgnoreCase(project.getProjectNo(), key)
                || containsIgnoreCase(project.getProjectName(), key)
                || containsIgnoreCase(project.getCollegeName(), key)
                || containsIgnoreCase(leaderUsername, key)
                || containsIgnoreCase(apply == null ? null : apply.getApplyContent(), key)
                || containsIgnoreCase(apply == null ? null : apply.getInnovationPoint(), key)
                || containsIgnoreCase(apply == null ? null : apply.getExpectedResult(), key);
    }

    private boolean containsIgnoreCase(String src, String keyword) {
        if (!StringUtils.hasText(src) || !StringUtils.hasText(keyword)) {
            return false;
        }
        return src.toLowerCase().contains(keyword.toLowerCase());
    }

    private ProjectSearchItemVO toVO(ProjectIndexDocument item) {
        if (item == null || item.getId() == null) {
            return null;
        }
        ProjectSearchItemVO vo = new ProjectSearchItemVO();
        vo.setId(item.getId());
        vo.setProjectNo(item.getProjectNo());
        vo.setProjectName(item.getProjectName());
        vo.setCollegeName(item.getCollegeName());
        vo.setLevelCode(item.getLevelCode());
        vo.setStatusCode(item.getStatusCode());
        vo.setLeaderUserId(item.getLeaderUserId());
        vo.setLeaderUsername(item.getLeaderUsername());
        vo.setKeywordHighlight(item.getKeywordHighlight());
        vo.setCreatedAt(item.getCreatedAt());
        return vo;
    }

    private ProjectSearchItemVO toVO(BizProject item, String leaderUsername, String keyword, BizProjectApply apply) {
        ProjectSearchItemVO vo = new ProjectSearchItemVO();
        vo.setId(item.getId());
        vo.setProjectNo(item.getProjectNo());
        vo.setProjectName(item.getProjectName());
        vo.setCollegeName(item.getCollegeName());
        vo.setLevelCode(item.getLevelCode());
        vo.setStatusCode(item.getStatusCode());
        vo.setLeaderUserId(item.getLeaderUserId());
        vo.setLeaderUsername(leaderUsername);
        vo.setKeywordHighlight(buildKeywordHighlight(item, leaderUsername, keyword, apply));
        vo.setCreatedAt(item.getCreatedAt());
        return vo;
    }

    private String buildKeywordHighlight(BizProject project, String leaderUsername, String keyword, BizProjectApply apply) {
        if (!StringUtils.hasText(keyword)) {
            return "";
        }
        String key = keyword.trim();
        if (containsIgnoreCase(project.getProjectName(), key)) {
            return "项目名匹配：" + project.getProjectName();
        }
        if (containsIgnoreCase(project.getProjectNo(), key)) {
            return "项目编号匹配：" + project.getProjectNo();
        }
        if (containsIgnoreCase(leaderUsername, key)) {
            return "负责人匹配：" + leaderUsername;
        }
        if (containsIgnoreCase(project.getCollegeName(), key)) {
            return "学院匹配：" + project.getCollegeName();
        }
        if (apply != null && containsIgnoreCase(apply.getApplyContent(), key)) {
            return "申报内容命中关键词";
        }
        if (apply != null && containsIgnoreCase(apply.getInnovationPoint(), key)) {
            return "创新点命中关键词";
        }
        if (apply != null && containsIgnoreCase(apply.getExpectedResult(), key)) {
            return "预期成果命中关键词";
        }
        return "";
    }

    private ProjectIndexDocument toDocument(BizProject project, String leaderUsername, BizProjectApply apply) {
        ProjectIndexDocument document = new ProjectIndexDocument();
        document.setId(project.getId());
        document.setProjectNo(project.getProjectNo());
        document.setProjectName(project.getProjectName());
        document.setCollegeName(project.getCollegeName());
        document.setLevelCode(project.getLevelCode());
        document.setStatusCode(project.getStatusCode());
        document.setLeaderUserId(project.getLeaderUserId());
        document.setLeaderUsername(leaderUsername);
        document.setApplyContent(apply == null ? "" : apply.getApplyContent());
        document.setInnovationPoint(apply == null ? "" : apply.getInnovationPoint());
        document.setExpectedResult(apply == null ? "" : apply.getExpectedResult());
        document.setCreatedAt(project.getCreatedAt());
        return document;
    }

    public static class ProjectIndexDocument {
        private Long id;
        private String projectNo;
        private String projectName;
        private String collegeName;
        private String levelCode;
        private String statusCode;
        private Long leaderUserId;
        private String leaderUsername;
        private String applyContent;
        private String innovationPoint;
        private String expectedResult;
        private String keywordHighlight;
        private java.time.LocalDateTime createdAt;

        public Long getId() {
            return id;
        }

        public void setId(Long id) {
            this.id = id;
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

        public String getCollegeName() {
            return collegeName;
        }

        public void setCollegeName(String collegeName) {
            this.collegeName = collegeName;
        }

        public String getLevelCode() {
            return levelCode;
        }

        public void setLevelCode(String levelCode) {
            this.levelCode = levelCode;
        }

        public String getStatusCode() {
            return statusCode;
        }

        public void setStatusCode(String statusCode) {
            this.statusCode = statusCode;
        }

        public Long getLeaderUserId() {
            return leaderUserId;
        }

        public void setLeaderUserId(Long leaderUserId) {
            this.leaderUserId = leaderUserId;
        }

        public String getLeaderUsername() {
            return leaderUsername;
        }

        public void setLeaderUsername(String leaderUsername) {
            this.leaderUsername = leaderUsername;
        }

        public String getKeywordHighlight() {
            return keywordHighlight;
        }

        public void setKeywordHighlight(String keywordHighlight) {
            this.keywordHighlight = keywordHighlight;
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

        public java.time.LocalDateTime getCreatedAt() {
            return createdAt;
        }

        public void setCreatedAt(java.time.LocalDateTime createdAt) {
            this.createdAt = createdAt;
        }
    }
}
