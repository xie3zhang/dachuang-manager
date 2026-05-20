<template>
  <div class="dashboard-page student-page">
    <el-card class="hero-card">
      <div class="hero-content">
        <div>
          <h2 class="module-title">学生创意空间</h2>
          <p class="text-secondary hero-subtitle">今天也在把灵感变成作品，慢一点也没关系，持续就很酷。</p>
          <div class="hero-tags">
            <el-tag effect="dark" type="primary">灵感在线</el-tag>
            <el-tag>状态：轻松模式</el-tag>
            <el-tag type="success">建议：先做一点点</el-tag>
          </div>
        </div>
        <img :src="illustration" alt="student-dashboard" class="illustration" />
      </div>
    </el-card>

    <el-row :gutter="16" class="mt-16">
      <el-col :span="8">
        <el-card class="mini-card">
          <p class="text-tertiary">今日关键词</p>
          <h3>探索</h3>
          <p class="text-secondary">把一个想法写下来，就是进步。</p>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="mini-card">
          <p class="text-tertiary">灵感条</p>
          <el-progress :percentage="76" :stroke-width="10" />
          <p class="text-secondary">看起来已经很有感觉了。</p>
        </el-card>
      </el-col>
      <el-col :span="8">
        <el-card class="mini-card">
          <p class="text-tertiary">随机提示</p>
          <h3>先完成，再完美</h3>
          <p class="text-secondary">别等状态满格，动手就会有状态。</p>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="mt-16">
      <template #header><span class="module-title">灵感看板</span></template>
      <div class="board-list">
        <div class="board-item">
          <span class="dot" />
          <div>
            <h4>开一个新点子</h4>
            <p class="text-secondary">写下一句最想做的功能描述。</p>
          </div>
        </div>
        <div class="board-item">
          <span class="dot" />
          <div>
            <h4>完善一个细节</h4>
            <p class="text-secondary">把已有内容再打磨 10 分钟。</p>
          </div>
        </div>
        <div class="board-item">
          <span class="dot" />
          <div>
            <h4>奖励自己</h4>
            <p class="text-secondary">做完后记得休息一下。</p>
          </div>
        </div>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import illustration from '@/img/dashboard/illustration.png';
</script>

<style scoped lang="scss">
.hero-card {
  background: linear-gradient(135deg, rgb(22 119 255 / 8%), rgb(82 196 26 / 6%));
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

.board-list {
  display: grid;
  gap: var(--ui-space-16);
}

.board-item {
  display: flex;
  gap: var(--ui-space-12);
  align-items: flex-start;
}

.dot {
  width: 10px;
  height: 10px;
  margin-top: 7px;
  border-radius: 50%;
  background: var(--ui-color-primary);
}

.board-item h4 {
  margin: 0;
  color: var(--ui-text-primary);
}
</style>
