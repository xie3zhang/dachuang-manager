<template>
  <div class="admin-setting-page">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="项目检索（ES）" name="search">
        <el-card>
          <template #header>
            <div class="header-row">
              <span class="module-title">项目检索</span>
              <div class="header-actions">
                <el-tag type="info">当前引擎：{{ searchEngine }}</el-tag>
                <el-button :loading="syncLoading" @click="syncProjectIndex">同步ES索引</el-button>
              </div>
            </div>
          </template>

          <el-form :inline="true" :model="searchQuery" class="search-form">
            <el-form-item label="项目名">
              <el-input v-model="searchQuery.projectName" clearable placeholder="支持模糊匹配" />
            </el-form-item>
            <el-form-item label="负责人">
              <el-input v-model="searchQuery.leaderUsername" clearable placeholder="负责人账号" />
            </el-form-item>
            <el-form-item label="学院">
              <el-input v-model="searchQuery.collegeName" clearable placeholder="学院名称" />
            </el-form-item>
            <el-form-item label="关键词">
              <el-input v-model="searchQuery.keyword" clearable placeholder="检索申报内容/创新点等" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadSearchTable">检索</el-button>
              <el-button @click="resetSearchQuery">重置</el-button>
            </el-form-item>
          </el-form>

          <el-table v-loading="searchLoading" :data="searchList">
            <template #empty>
              <el-empty :image="emptyImage" description="暂无检索结果" />
            </template>
            <el-table-column prop="projectNo" label="项目编号" min-width="130" />
            <el-table-column prop="projectName" label="项目名称" min-width="200" />
            <el-table-column prop="leaderUsername" label="负责人" width="120" />
            <el-table-column prop="collegeName" label="学院" min-width="160" />
            <el-table-column label="状态" width="120">
              <template #default="{ row }">
                {{ labelProjectStatus(row.statusCode) }}
              </template>
            </el-table-column>
            <el-table-column prop="keywordHighlight" label="命中摘要" min-width="220" show-overflow-tooltip />
            <el-table-column prop="createdAt" label="创建时间" min-width="170" />
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="操作日志查询" name="log">
        <el-card>
          <template #header>
            <span class="module-title">操作日志查询</span>
          </template>

          <el-form :inline="true" :model="logQuery" class="search-form">
            <el-form-item label="模块">
              <el-input v-model="logQuery.moduleName" clearable placeholder="模块名" />
            </el-form-item>
            <el-form-item label="操作类型">
              <el-input v-model="logQuery.operationType" clearable placeholder="操作类型" />
            </el-form-item>
            <el-form-item label="操作人">
              <el-input v-model="logQuery.username" clearable placeholder="用户名" />
            </el-form-item>
            <el-form-item label="关键词">
              <el-input v-model="logQuery.keyword" clearable placeholder="路径/参数关键词" />
            </el-form-item>
            <el-form-item label="时间范围">
              <el-date-picker
                v-model="logTimeRange"
                type="datetimerange"
                value-format="YYYY-MM-DD HH:mm:ss"
                range-separator="至"
                start-placeholder="开始时间"
                end-placeholder="结束时间"
              />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" @click="loadLogTable">查询</el-button>
              <el-button @click="resetLogQuery">重置</el-button>
            </el-form-item>
          </el-form>

          <el-table v-loading="logLoading" :data="logList">
            <template #empty>
              <el-empty :image="emptyImage" description="暂无日志记录" />
            </template>
            <el-table-column prop="createdAt" label="时间" min-width="170" />
            <el-table-column prop="username" label="操作人" width="120" />
            <el-table-column label="模块" width="150">
              <template #default="{ row }">
                {{ labelOperationModule(row.moduleName) }}
              </template>
            </el-table-column>
            <el-table-column label="类型" width="150">
              <template #default="{ row }">
                {{ labelOperationType(row.operationType) }}
              </template>
            </el-table-column>
            <el-table-column prop="requestPath" label="路径" min-width="220" show-overflow-tooltip />
            <el-table-column prop="requestParam" label="参数" min-width="220" show-overflow-tooltip />
            <el-table-column prop="resultCode" label="结果码" width="100" />
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import {
  pageOperationLogApi,
  searchProjectApi,
  syncProjectIndexApi,
  type OperationLogItem,
  type ProjectSearchItem
} from '@/api/setting';
import { labelOperationModule, labelOperationType, labelProjectStatus } from '@/utils/labels';

const activeTab = ref('search');
const searchLoading = ref(false);
const logLoading = ref(false);
const syncLoading = ref(false);
const searchList = ref<ProjectSearchItem[]>([]);
const logList = ref<OperationLogItem[]>([]);
const searchEngine = ref<'ES' | 'DB'>('DB');

const searchQuery = reactive({
  projectName: '',
  leaderUsername: '',
  collegeName: '',
  keyword: ''
});

const logQuery = reactive({
  moduleName: '',
  operationType: '',
  username: '',
  keyword: ''
});
const logTimeRange = ref<[string, string] | []>([]);

const loadSearchTable = async () => {
  try {
    searchLoading.value = true;
    const { data } = await searchProjectApi({
      page: 1,
      size: 50,
      projectName: searchQuery.projectName.trim() || undefined,
      leaderUsername: searchQuery.leaderUsername.trim() || undefined,
      collegeName: searchQuery.collegeName.trim() || undefined,
      keyword: searchQuery.keyword.trim() || undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '检索失败');
      return;
    }
    searchList.value = data.data.list || [];
    searchEngine.value = data.data.engine === 'ES' ? 'ES' : 'DB';
  } finally {
    searchLoading.value = false;
  }
};

const resetSearchQuery = async () => {
  searchQuery.projectName = '';
  searchQuery.leaderUsername = '';
  searchQuery.collegeName = '';
  searchQuery.keyword = '';
  await loadSearchTable();
};

const syncProjectIndex = async () => {
  try {
    syncLoading.value = true;
    const { data } = await syncProjectIndexApi();
    if (data.code !== 200) {
      ElMessage.error(data.message || '同步失败');
      return;
    }
    ElMessage.success(`同步成功，共写入 ${data.data.total} 条索引`);
    await loadSearchTable();
  } finally {
    syncLoading.value = false;
  }
};

const loadLogTable = async () => {
  try {
    logLoading.value = true;
    const { data } = await pageOperationLogApi({
      page: 1,
      size: 50,
      moduleName: logQuery.moduleName.trim() || undefined,
      operationType: logQuery.operationType.trim() || undefined,
      username: logQuery.username.trim() || undefined,
      keyword: logQuery.keyword.trim() || undefined,
      startTime: Array.isArray(logTimeRange.value) ? logTimeRange.value[0] : undefined,
      endTime: Array.isArray(logTimeRange.value) ? logTimeRange.value[1] : undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '日志查询失败');
      return;
    }
    logList.value = data.data.list || [];
  } finally {
    logLoading.value = false;
  }
};

const resetLogQuery = async () => {
  logQuery.moduleName = '';
  logQuery.operationType = '';
  logQuery.username = '';
  logQuery.keyword = '';
  logTimeRange.value = [];
  await loadLogTable();
};

void loadSearchTable();
void loadLogTable();
</script>

<style scoped lang="scss">
.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: var(--ui-space-12);
}

.search-form {
  margin-bottom: var(--ui-space-8);
}
</style>
