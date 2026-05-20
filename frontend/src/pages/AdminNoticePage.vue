<template>
  <div class="admin-notice-page">
    <el-card>
      <template #header>
        <span class="module-title">公告发布</span>
      </template>
      <el-form :model="form" label-width="90px">
        <el-form-item label="公告标题">
          <el-input v-model="form.title" maxlength="120" show-word-limit placeholder="请输入公告标题" />
        </el-form-item>
        <el-form-item label="接收角色">
          <el-select v-model="form.targetRole" style="width: 220px">
            <el-option label="全体用户" value="ALL" />
            <el-option label="学生" value="student" />
            <el-option label="教师" value="teacher" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="公告内容">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="5"
            maxlength="2000"
            show-word-limit
            placeholder="请输入公告正文"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="publishLoading" @click="publishNotice">发布公告</el-button>
          <el-button @click="resetForm">重置</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="mt-16">
      <template #header>
        <div class="header-row">
          <span class="module-title">公告列表</span>
          <el-button size="small" @click="loadNoticeList">刷新</el-button>
        </div>
      </template>

      <el-table v-loading="tableLoading" :data="noticeList">
        <template #empty>
          <el-empty :image="emptyImage" description="暂无公告" />
        </template>
        <el-table-column prop="title" label="标题" min-width="220" show-overflow-tooltip />
        <el-table-column prop="content" label="内容" min-width="320" show-overflow-tooltip />
        <el-table-column label="接收角色" width="120">
          <template #default="{ row }">
            <el-tag>{{ targetRoleLabel(row.targetRole) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="publisherUsername" label="发布人" width="120" />
        <el-table-column prop="createdAt" label="发布时间" min-width="180" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import {
  adminPageNoticeApi,
  adminPublishNoticeApi,
  type NoticeItem,
  type NoticePublishPayload
} from '@/api/message';

const tableLoading = ref(false);
const publishLoading = ref(false);
const noticeList = ref<NoticeItem[]>([]);

const form = reactive<NoticePublishPayload>({
  title: '',
  content: '',
  targetRole: 'ALL'
});

const targetRoleLabel = (role: string) => {
  if (role === 'student') return '学生';
  if (role === 'teacher') return '教师';
  if (role === 'admin') return '管理员';
  return '全体';
};

const resetForm = () => {
  form.title = '';
  form.content = '';
  form.targetRole = 'ALL';
};

const loadNoticeList = async () => {
  try {
    tableLoading.value = true;
    const { data } = await adminPageNoticeApi({ page: 1, size: 50 });
    if (data.code !== 200) {
      ElMessage.error(data.message || '公告加载失败');
      return;
    }
    noticeList.value = data.data.list || [];
  } finally {
    tableLoading.value = false;
  }
};

const publishNotice = async () => {
  if (!form.title.trim() || !form.content.trim()) {
    ElMessage.warning('请完整填写公告标题与内容');
    return;
  }
  try {
    publishLoading.value = true;
    const { data } = await adminPublishNoticeApi({
      title: form.title.trim(),
      content: form.content.trim(),
      targetRole: form.targetRole
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '发布失败');
      return;
    }
    ElMessage.success('公告发布成功');
    resetForm();
    await loadNoticeList();
  } finally {
    publishLoading.value = false;
  }
};

onMounted(() => {
  void loadNoticeList();
});
</script>

<style scoped lang="scss">
.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.mt-16 {
  margin-top: var(--ui-space-16);
}
</style>
