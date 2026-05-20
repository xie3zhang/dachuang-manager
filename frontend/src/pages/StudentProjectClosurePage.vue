<template>
  <div class="student-project-closure-page">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="结题提交" name="closure">
        <el-card>
          <template #header><span class="module-title">结题提交</span></template>
          <el-form :model="closureForm" label-width="110px">
            <el-form-item label="项目">
              <el-select v-model="closureForm.projectId" placeholder="请选择项目">
                <el-option
                  v-for="item in projectOptions"
                  :key="item.id"
                  :label="`${item.projectNo} - ${item.projectName}`"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="结题总结">
              <el-input v-model="closureForm.summary" type="textarea" :rows="4" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="submitLoading" @click="submitClosure">提交结题</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="mt-16">
          <template #header><span class="module-title">结题记录</span></template>
          <el-table v-loading="closureLoading" :data="closureList">
            <template #empty>
              <el-empty :image="emptyImage" description="暂无结题记录" />
            </template>
            <el-table-column prop="projectNo" label="项目编号" min-width="130" />
            <el-table-column prop="projectName" label="项目名称" min-width="180" />
            <el-table-column label="状态" width="120">
              <template #default="{ row }">
                {{ labelReviewStatus(row.reviewStatus) }}
              </template>
            </el-table-column>
            <el-table-column prop="summary" label="总结" min-width="220" show-overflow-tooltip />
            <el-table-column prop="createdAt" label="提交时间" min-width="170" />
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="成果上传" name="achievement">
        <el-card>
          <template #header><span class="module-title">成果上传</span></template>
          <el-form :model="achievementForm" label-width="110px">
            <el-form-item label="项目">
              <el-select v-model="achievementForm.projectId" placeholder="请选择项目">
                <el-option
                  v-for="item in projectOptions"
                  :key="item.id"
                  :label="`${item.projectNo} - ${item.projectName}`"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="成果类型">
              <el-select v-model="achievementForm.achievementType" placeholder="请选择">
                <el-option label="论文" value="PAPER" />
                <el-option label="专利" value="PATENT" />
                <el-option label="软件著作权" value="SOFTWARE" />
                <el-option label="获奖" value="AWARD" />
                <el-option label="其他" value="OTHER" />
              </el-select>
            </el-form-item>
            <el-form-item label="成果标题">
              <el-input v-model="achievementForm.title" />
            </el-form-item>
            <el-form-item label="成果描述">
              <el-input v-model="achievementForm.description" type="textarea" :rows="3" />
            </el-form-item>
            <el-form-item label="附件路径">
              <AttachmentUpload v-model="achievementForm.filePath" module="project-achievement" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="submitLoading" @click="submitAchievement">上传成果</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="mt-16">
          <template #header><span class="module-title">成果记录</span></template>
          <el-table v-loading="achievementLoading" :data="achievementList">
            <template #empty>
              <el-empty :image="emptyImage" description="暂无成果记录" />
            </template>
            <el-table-column prop="projectNo" label="项目编号" min-width="130" />
            <el-table-column prop="projectName" label="项目名称" min-width="170" />
            <el-table-column label="成果类型" width="120">
              <template #default="{ row }">
                {{ labelAchievementType(row.achievementType) }}
              </template>
            </el-table-column>
            <el-table-column prop="title" label="标题" min-width="180" show-overflow-tooltip />
            <el-table-column prop="description" label="描述" min-width="220" show-overflow-tooltip />
            <el-table-column prop="createdAt" label="上传时间" min-width="170" />
          </el-table>
        </el-card>
      </el-tab-pane>
    </el-tabs>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import AttachmentUpload from '@/components/AttachmentUpload.vue';
import { studentProjectOptionsApi, type ProjectOptionItem } from '@/api/process';
import { labelAchievementType, labelReviewStatus } from '@/utils/labels';
import {
  pageAchievementApi,
  pageClosureApi,
  submitAchievementApi,
  submitClosureApi,
  type AchievementItem,
  type ClosureItem
} from '@/api/closure';

const activeTab = ref('closure');
const submitLoading = ref(false);
const closureLoading = ref(false);
const achievementLoading = ref(false);
const projectOptions = ref<ProjectOptionItem[]>([]);
const closureList = ref<ClosureItem[]>([]);
const achievementList = ref<AchievementItem[]>([]);

const closureForm = reactive({
  projectId: undefined as number | undefined,
  summary: ''
});

const achievementForm = reactive({
  projectId: undefined as number | undefined,
  achievementType: '',
  title: '',
  description: '',
  filePath: ''
});

const loadProjectOptions = async () => {
  const { data } = await studentProjectOptionsApi();
  if (data.code === 200) {
    projectOptions.value = data.data || [];
  }
};

const loadClosure = async () => {
  try {
    closureLoading.value = true;
    const { data } = await pageClosureApi({ page: 1, size: 50 });
    if (data.code === 200) closureList.value = data.data.list || [];
  } finally {
    closureLoading.value = false;
  }
};

const loadAchievement = async () => {
  try {
    achievementLoading.value = true;
    const { data } = await pageAchievementApi({ page: 1, size: 50 });
    if (data.code === 200) achievementList.value = data.data.list || [];
  } finally {
    achievementLoading.value = false;
  }
};

const submitClosure = async () => {
  if (!closureForm.projectId || !closureForm.summary.trim()) {
    ElMessage.error('请完整填写结题信息');
    return;
  }
  try {
    submitLoading.value = true;
    const { data } = await submitClosureApi({
      projectId: closureForm.projectId,
      summary: closureForm.summary.trim(),
      
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '提交失败');
      return;
    }
    ElMessage.success('结题提交成功');
    closureForm.summary = '';
    await loadClosure();
  } catch (err: any) {
    ElMessage.error(err?.response?.data?.message || '提交失败');
  } finally {
    submitLoading.value = false;
  }
};

const submitAchievement = async () => {
  if (!achievementForm.projectId || !achievementForm.achievementType || !achievementForm.title.trim()) {
    ElMessage.error('请完整填写成果信息');
    return;
  }
  try {
    submitLoading.value = true;
    const { data } = await submitAchievementApi({
      projectId: achievementForm.projectId,
      achievementType: achievementForm.achievementType,
      title: achievementForm.title.trim(),
      description: achievementForm.description.trim() || undefined,
      filePath: achievementForm.filePath.trim() || undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '上传失败');
      return;
    }
    ElMessage.success('成果上传成功');
    achievementForm.title = '';
    achievementForm.description = '';
    achievementForm.filePath = '';
    await loadAchievement();
  } catch (_error) {
    ElMessage.error('上传失败');
  } finally {
    submitLoading.value = false;
  }
};

onMounted(async () => {
  await loadProjectOptions();
  await loadClosure();
  await loadAchievement();
});
</script>

<style scoped lang="scss">
.mt-16 {
  margin-top: var(--ui-space-16);
}
</style>
