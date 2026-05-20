<template>
  <div class="dashboard-page admin-page">
    <el-card class="hero-card">
      <div class="hero-content">
        <div>
          <h2 class="module-title">管理员总览台</h2>
          <p class="text-secondary hero-subtitle">自动刷新项目实时数据，便于快速掌握全校进度。</p>
          <div class="hero-tags">
            <el-tag effect="dark" type="primary">每30秒自动刷新</el-tag>
            <el-tag type="success">后端联动中</el-tag>
            <el-tag type="warning">支持手动刷新</el-tag>
          </div>
        </div>
        <img :src="illustration" alt="admin-dashboard" class="illustration" />
      </div>
    </el-card>

    <el-row :gutter="16" class="mt-16">
      <el-col :span="6">
        <el-card class="stat-card">
          <p class="text-tertiary">项目总数</p>
          <h2>{{ overview?.totalProjects ?? 0 }}</h2>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <p class="text-tertiary">待教师审核</p>
          <h2>{{ overview?.pendingTeacherReviews ?? 0 }}</h2>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <p class="text-tertiary">系统用户数</p>
          <h2>{{ overview?.totalUsers ?? 0 }}</h2>
        </el-card>
      </el-col>
      <el-col :span="6">
        <el-card class="stat-card">
          <p class="text-tertiary">全站未读消息</p>
          <h2>{{ overview?.unreadMessages ?? 0 }}</h2>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16" class="mt-16">
      <el-col :span="12">
        <el-card>
          <template #header><span class="module-title">运营指标</span></template>
          <div class="metric-item">
            <span class="text-secondary">结题率</span>
            <strong>{{ overview?.closureRate ?? '0.00%' }}</strong>
          </div>
          <div class="metric-item">
            <span class="text-secondary">经费使用总额</span>
            <strong>{{ overview?.totalFundUsage ?? 0 }}</strong>
          </div>
          <el-button class="mt-16" type="primary" plain :loading="loading" @click="loadData">立即刷新</el-button>
        </el-card>
      </el-col>
      <el-col :span="12">
        <el-card>
          <template #header><span class="module-title">项目状态分布</span></template>
          <el-table :data="overview?.statusDistribution || []" size="small" height="220">
            <el-table-column label="状态" min-width="120">
              <template #default="{ row }">
                {{ labelProjectStatus(row.name) }}
              </template>
            </el-table-column>
            <el-table-column prop="value" label="数量" width="100" />
          </el-table>
        </el-card>
      </el-col>
    </el-row>
  </div>
</template>

<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import illustration from '@/img/dashboard/illustration.png';
import { adminDashboardOverviewApi, type AdminDashboardOverviewData } from '@/api/dashboard';
import { labelProjectStatus } from '@/utils/labels';

const loading = ref(false);
const overview = ref<AdminDashboardOverviewData | null>(null);
let timer: ReturnType<typeof setInterval> | null = null;

const loadData = async () => {
  try {
    loading.value = true;
    const { data } = await adminDashboardOverviewApi();
    if (data.code !== 200) {
      ElMessage.error(data.message || '加载看板数据失败');
      return;
    }
    overview.value = data.data;
  } finally {
    loading.value = false;
  }
};

onMounted(async () => {
  await loadData();
  timer = setInterval(() => {
    void loadData();
  }, 30000);
});

onBeforeUnmount(() => {
  if (timer) {
    clearInterval(timer);
  }
});
</script>

<style scoped lang="scss">
.hero-card {
  background: linear-gradient(135deg, rgb(22 119 255 / 10%), rgb(47 84 235 / 8%));
}

.hero-content {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: var(--ui-space-16);
}

.hero-subtitle {
  margin-top: var(--ui-space-8);
}

.hero-tags {
  margin-top: var(--ui-space-12);
  display: flex;
  gap: var(--ui-space-8);
  flex-wrap: wrap;
}

.illustration {
  width: 120px;
  height: 120px;
  border-radius: var(--ui-radius-base);
  border: 1px solid var(--ui-border-color);
}

.mt-16 {
  margin-top: var(--ui-space-16);
}

.stat-card h2 {
  margin-top: var(--ui-space-8);
}

.metric-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: var(--ui-space-12);
}
</style>
