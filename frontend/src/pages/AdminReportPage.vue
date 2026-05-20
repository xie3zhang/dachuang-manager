<template>
  <div class="admin-report-page">
    <el-card>
      <template #header>
        <div class="header-row">
          <span class="module-title">统计报表</span>
          <el-button type="primary" :loading="exportLoading" @click="exportExcel">导出Excel</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="年份">
          <el-input-number v-model="query.year" :min="2020" :max="2035" :controls="false" placeholder="全部" />
        </el-form-item>
        <el-form-item label="学院">
          <el-input v-model="query.collegeName" placeholder="全部学院" clearable />
        </el-form-item>
        <el-form-item label="项目级别">
          <el-select v-model="query.levelCode" clearable placeholder="全部级别">
            <el-option label="校级" value="SCHOOL" />
            <el-option label="省级" value="PROVINCE" />
            <el-option label="国家级" value="NATIONAL" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadData">查询</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>

      <div class="summary-grid">
        <el-card class="summary-item">
          <p class="text-tertiary">总项目数</p>
          <h2>{{ overview?.totalProjects ?? 0 }}</h2>
        </el-card>
        <el-card class="summary-item">
          <p class="text-tertiary">已结题数</p>
          <h2>{{ overview?.closedProjects ?? 0 }}</h2>
        </el-card>
        <el-card class="summary-item">
          <p class="text-tertiary">结题率</p>
          <h2>{{ overview?.closureRate ?? '0.00%' }}</h2>
        </el-card>
        <el-card class="summary-item">
          <p class="text-tertiary">获奖成果数</p>
          <h2>{{ overview?.awardCount ?? 0 }}</h2>
        </el-card>
        <el-card class="summary-item">
          <p class="text-tertiary">经费使用总额</p>
          <h2>{{ overview?.totalFundUsage ?? 0 }}</h2>
        </el-card>
      </div>
    </el-card>

    <el-card class="mt-16">
      <template #header><span class="module-title">按学院统计</span></template>
      <el-table :data="overview?.byCollege || []">
        <el-table-column prop="dimension" label="学院" min-width="180" />
        <el-table-column prop="totalProjects" label="项目总数" width="120" />
        <el-table-column prop="closedProjects" label="已结题数" width="120" />
        <el-table-column prop="closureRate" label="结题率" width="120" />
        <el-table-column prop="awardCount" label="获奖成果数" width="130" />
        <el-table-column prop="fundUsageAmount" label="经费使用总额" width="150" />
      </el-table>
    </el-card>

    <el-card class="mt-16">
      <template #header><span class="module-title">按年份统计</span></template>
      <el-table :data="overview?.byYear || []">
        <el-table-column prop="dimension" label="年份" width="120" />
        <el-table-column prop="totalProjects" label="项目总数" width="120" />
        <el-table-column prop="closedProjects" label="已结题数" width="120" />
        <el-table-column prop="closureRate" label="结题率" width="120" />
        <el-table-column prop="awardCount" label="获奖成果数" width="130" />
        <el-table-column prop="fundUsageAmount" label="经费使用总额" width="150" />
      </el-table>
    </el-card>

    <el-card class="mt-16">
      <template #header><span class="module-title">按项目级别统计</span></template>
      <el-table :data="overview?.byLevel || []">
        <el-table-column label="级别" width="140">
          <template #default="{ row }">
            {{ labelProjectLevel(row.dimension) }}
          </template>
        </el-table-column>
        <el-table-column prop="totalProjects" label="项目总数" width="120" />
        <el-table-column prop="closedProjects" label="已结题数" width="120" />
        <el-table-column prop="closureRate" label="结题率" width="120" />
        <el-table-column prop="awardCount" label="获奖成果数" width="130" />
        <el-table-column prop="fundUsageAmount" label="经费使用总额" width="150" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { reportExportExcelApi, reportOverviewApi, type ReportOverviewData } from '@/api/report';
import { labelProjectLevel } from '@/utils/labels';

const exportLoading = ref(false);
const overview = ref<ReportOverviewData | null>(null);

const query = reactive({
  year: undefined as number | undefined,
  collegeName: '',
  levelCode: ''
});

const buildParams = () => ({
  year: query.year,
  collegeName: query.collegeName.trim() || undefined,
  levelCode: query.levelCode || undefined
});

const loadData = async () => {
  const { data } = await reportOverviewApi(buildParams());
  if (data.code !== 200) {
    ElMessage.error(data.message || '加载失败');
    return;
  }
  overview.value = data.data;
};

const onReset = async () => {
  query.year = undefined;
  query.collegeName = '';
  query.levelCode = '';
  await loadData();
};

const exportExcel = async () => {
  try {
    exportLoading.value = true;
    const response = await reportExportExcelApi(buildParams());
    const blob = new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    const timestamp = new Date().toISOString().replace(/[-:T]/g, '').slice(0, 14);
    link.href = url;
    link.download = `project-report-${timestamp}.xlsx`;
    link.click();
    URL.revokeObjectURL(url);
    ElMessage.success('导出成功');
  } catch (_error) {
    ElMessage.error('导出失败');
  } finally {
    exportLoading.value = false;
  }
};

onMounted(() => {
  void loadData();
});
</script>

<style scoped lang="scss">
.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.search-form {
  margin-bottom: var(--ui-space-8);
}

.summary-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(160px, 1fr));
  gap: var(--ui-space-16);
}

.summary-item h2 {
  margin-top: var(--ui-space-8);
}

.mt-16 {
  margin-top: var(--ui-space-16);
}
</style>
