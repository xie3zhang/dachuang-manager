<template>
  <div class="dashboard-page">
    <el-card class="dashboard-card">
      <template #header>
        <div class="module-title">系统首页</div>
      </template>
      <div class="content">
        <img :src="illustration" alt="dashboard" class="illustration" />
        <p class="text-secondary">前后端脚手架已就绪，可开始分模块开发。</p>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import illustration from '@/img/dashboard/illustration.png';
</script>

<style scoped lang="scss">
.dashboard-page {
  .dashboard-card {
    border-radius: var(--ui-radius-base);
  }

  .content {
    display: flex;
    align-items: center;
    gap: var(--ui-space-16);

    .illustration {
      width: 96px;
      height: 96px;
      border-radius: var(--ui-radius-base);
      border: 1px solid var(--ui-border-color);
    }
  }
}
</style>
