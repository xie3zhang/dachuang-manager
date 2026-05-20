<template>
  <div class="teacher-log-page">
    <el-card>
      <template #header><span class="module-title">指导日志</span></template>

      <el-form :model="form" label-width="110px">
        <el-form-item label="项目">
          <el-select v-model="form.projectId" placeholder="请选择项目">
            <el-option
              v-for="item in projectOptions"
              :key="item.id"
              :label="`${item.projectNo} - ${item.projectName}`"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="指导时间">
          <el-date-picker
            v-model="form.guidanceDate"
            type="datetime"
            value-format="YYYY-MM-DDTHH:mm:ss"
            placeholder="请选择"
          />
        </el-form-item>
        <el-form-item label="指导内容">
          <el-input v-model="form.content" type="textarea" :rows="4" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="submitLoading" @click="submitLog">提交日志</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="mt-16">
      <template #header><span class="module-title">日志记录</span></template>
      <el-table v-loading="loading" :data="tableData">
        <template #empty>
          <el-empty :image="emptyImage" description="暂无日志数据" />
        </template>
        <el-table-column prop="projectNo" label="项目编号" min-width="130" />
        <el-table-column prop="projectName" label="项目名称" min-width="180" />
        <el-table-column prop="guidanceDate" label="指导时间" min-width="170" />
        <el-table-column prop="content" label="内容" min-width="260" show-overflow-tooltip />
        <el-table-column prop="createdAt" label="记录时间" min-width="170" />
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import {
  pageGuidanceLogApi,
  submitGuidanceLogApi,
  teacherProjectOptionsApi,
  type GuidanceLogItem,
  type ProjectOptionItem
} from '@/api/process';

const loading = ref(false);
const submitLoading = ref(false);
const tableData = ref<GuidanceLogItem[]>([]);
const projectOptions = ref<ProjectOptionItem[]>([]);

const form = reactive({
  projectId: undefined as number | undefined,
  guidanceDate: '',
  content: ''
});

const loadProjectOptions = async () => {
  const { data } = await teacherProjectOptionsApi();
  if (data.code === 200) {
    projectOptions.value = data.data || [];
  }
};

const loadLogs = async () => {
  try {
    loading.value = true;
    const { data } = await pageGuidanceLogApi({ page: 1, size: 50 });
    if (data.code === 200) {
      tableData.value = data.data.list || [];
    }
  } finally {
    loading.value = false;
  }
};

const submitLog = async () => {
  if (!form.projectId || !form.guidanceDate || !form.content.trim()) {
    ElMessage.error('请完整填写指导日志');
    return;
  }
  try {
    submitLoading.value = true;
    const { data } = await submitGuidanceLogApi({
      projectId: form.projectId,
      guidanceDate: form.guidanceDate,
      content: form.content.trim()
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '提交失败');
      return;
    }
    ElMessage.success('提交成功');
    form.content = '';
    await loadLogs();
  } catch (_error) {
    ElMessage.error('提交失败');
  } finally {
    submitLoading.value = false;
  }
};

onMounted(async () => {
  await loadProjectOptions();
  await loadLogs();
});
</script>

<style scoped lang="scss">
.mt-16 {
  margin-top: var(--ui-space-16);
}
</style>

