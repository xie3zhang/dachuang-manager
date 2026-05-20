<template>
  <div class="dashboard-page teacher-page">
    <el-card class="hero-card">
      <div class="hero-content">
        <div>
          <h2 class="module-title">教师工作台</h2>
          <p class="text-secondary hero-subtitle">每一次反馈，都是学生成长路上的加速器。</p>
          <div class="hero-tags">
            <el-tag type="success">指导中</el-tag>
            <el-tag type="warning">评审窗口开启</el-tag>
            <el-tag>今日节奏：稳</el-tag>
          </div>
        </div>
        <img :src="illustration" alt="teacher-dashboard" class="illustration" />
      </div>
    </el-card>

    <el-row :gutter="16" class="mt-16">
      <el-col :span="8">
        <el-card class="mini-card">
          <p class="text-tertiary">教学氛围值</p>
          <h3>92</h3>
          <el-progress :percentage="92" :stroke-width="10" status="success" />
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="mini-card">
          <p class="text-tertiary">今日建议</p>
          <h3>多给具体反馈</h3>
          <p class="text-secondary">一句可执行建议，胜过十句笼统评价。</p>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="mini-card">
          <p class="text-tertiary">状态提醒</p>
          <h3>保持耐心</h3>
          <p class="text-secondary">慢就是快，持续沟通最有效。</p>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="mt-16">
      <template #header><span class="module-title">指导节奏建议</span></template>
      <el-timeline>
        <el-timeline-item timestamp="09:00" type="primary">浏览学生最新提交内容</el-timeline-item>
        <el-timeline-item timestamp="14:00" type="success">集中处理评审意见</el-timeline-item>
        <el-timeline-item timestamp="18:00" type="warning">记录今日指导摘要</el-timeline-item>
      </el-timeline>
      <el-alert
        title="温馨提示：可按你习惯随时调整。"
        type="info"
        :closable="false"
      />
    </el-card>
  </div>
</template>

<script setup lang="ts">
import illustration from '@/img/dashboard/illustration.png';
</script>

<style scoped lang="scss">
.hero-card {
  background: linear-gradient(135deg, rgb(82 196 26 / 8%), rgb(22 119 255 / 6%));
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

.mini-card h3 {
  margin-top: var(--ui-space-8);
  margin-bottom: var(--ui-space-8);
}

.mt-16 {
  margin-top: var(--ui-space-16);
}

.el-alert {
  margin-top: var(--ui-space-16);
}
</style>
