<template>
  <el-container class="layout-root">
    <el-aside width="220px" class="layout-aside">
      <div class="logo">大学生创新创业项目管理系统</div>
      <el-menu router :default-active="$route.path" class="menu">
        <el-menu-item v-for="item in menuItems" :key="item.path" :index="item.path">
          <el-badge :value="unreadCount" :hidden="!item.showUnreadBadge || unreadCount <= 0">
            {{ item.title }}
          </el-badge>
        </el-menu-item>
      </el-menu>
    </el-aside>

    <el-container>
      <el-header class="layout-header">
        <span>{{ pageTitle }}</span>
        <div class="header-actions">
          <el-tag type="primary">{{ roleLabel }}</el-tag>
          <el-button text type="primary" @click="handleLogout">退出登录</el-button>
        </div>
      </el-header>
      <el-main class="layout-main">
        <RouterView />
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup lang="ts">
import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { logoutApi } from '@/api/auth';
import { useMessageStore } from '@/store/message';
import { useUserStore } from '@/store/user';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const messageStore = useMessageStore();

const roleLabelMap: Record<string, string> = {
  student: '学生',
  teacher: '教师',
  admin: '管理员'
};

interface MenuItem {
  path: string;
  title: string;
  showUnreadBadge?: boolean;
}

const menuMap: Record<'student' | 'teacher' | 'admin', MenuItem[]> = {
  student: [
    { path: '/student/dashboard', title: '学生首页' },
    { path: '/student/project/apply', title: '项目申报' },
    { path: '/student/project/list', title: '我的项目' },
    { path: '/student/project/progress', title: '过程管理' },
    { path: '/student/project/closure', title: '结题成果' },
    { path: '/student/fund-usage', title: '经费使用' },
    { path: '/student/chat', title: '在线咨询', showUnreadBadge: true }
  ],
  teacher: [
    { path: '/teacher/dashboard', title: '教师首页' },
    { path: '/teacher/review', title: '教师评审' },
    { path: '/teacher/log', title: '指导日志' },
    { path: '/teacher/chat', title: '在线咨询', showUnreadBadge: true }
  ],
  admin: [
    { path: '/admin/dashboard', title: '管理员首页' },
    { path: '/admin/user', title: '用户管理' },
    { path: '/admin/project', title: '项目管理' },
    { path: '/admin/report', title: '统计报表' },
    { path: '/admin/fund-usage', title: '经费使用' },
    { path: '/admin/notice', title: '公告管理' },
    { path: '/admin/workflow', title: '流程配置' },
    { path: '/admin/setting', title: '系统设置' }
  ]
};

const menuItems = computed(() => {
  const role = userStore.role;
  if (!role) return [];
  return menuMap[role as 'student' | 'teacher' | 'admin'];
});

const roleLabel = computed(() => roleLabelMap[userStore.role] || '未登录');
const unreadCount = computed(() => messageStore.unreadCount);

const pageTitle = computed(() => {
  if (typeof route.meta.title === 'string' && route.meta.title) {
    return route.meta.title;
  }
  return '系统主页';
});

const handleLogout = async () => {
  try {
    await logoutApi();
  } catch (_error) {
    // Ignore network exception and enforce local logout.
  } finally {
    userStore.clearAuth();
    messageStore.reset();
    ElMessage.success('已退出登录');
    await router.push('/login');
  }
};

onMounted(() => {
  if (userStore.isLoggedIn) {
    void messageStore.initMessageChannel();
  }
});
</script>

<style scoped lang="scss">
.layout-root {
  min-height: 100vh;
}

.layout-aside {
  background: var(--ui-sidebar-bg);
  color: var(--ui-sidebar-text);

  .logo {
    height: 60px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: var(--ui-font-size-h3);
    font-weight: 600;
  }

  .menu {
    border-right: none;
    --el-menu-bg-color: var(--ui-sidebar-bg);
    --el-menu-text-color: var(--ui-sidebar-text);
    --el-menu-active-color: var(--ui-sidebar-active-text);
    --el-menu-hover-bg-color: var(--ui-sidebar-hover-bg);
  }
}

.layout-header {
  height: 60px;
  background: var(--ui-bg-card);
  border-bottom: 1px solid var(--ui-border-color);
  padding: 0 var(--ui-space-24);
  display: flex;
  align-items: center;
  justify-content: space-between;

  span {
    font-size: var(--ui-font-size-base);
    color: var(--ui-text-secondary);
  }
}

.header-actions {
  display: flex;
  align-items: center;
  gap: var(--ui-space-12);
}

.layout-main {
  background: var(--ui-bg-page);
  padding: var(--ui-space-24);
}
</style>
