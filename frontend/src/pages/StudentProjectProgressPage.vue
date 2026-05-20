<template>
  <div class="student-project-progress-page">
    <el-tabs v-model="activeTab">
      <el-tab-pane label="进度报告" name="progress">
        <el-card>
          <template #header><span class="module-title">提交进度报告</span></template>
          <el-form :model="progressForm" label-width="110px">
            <el-form-item label="项目">
              <el-select v-model="progressForm.projectId" placeholder="请选择项目">
                <el-option
                  v-for="item in projectOptions"
                  :key="item.id"
                  :label="`${item.projectNo} - ${item.projectName}`"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="报告标题">
              <el-input v-model="progressForm.reportTitle" />
            </el-form-item>
            <el-form-item label="进度百分比">
              <el-input-number v-model="progressForm.progressPercent" :min="0" :max="100" />
            </el-form-item>
            <el-form-item label="报告内容">
              <el-input v-model="progressForm.reportContent" type="textarea" :rows="4" />
            </el-form-item>
            <el-form-item label="附件路径">
              <AttachmentUpload v-model="progressForm.filePath" module="project-progress" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="submitLoading" @click="submitProgress">提交</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="mt-16">
          <template #header><span class="module-title">我的进度报告</span></template>
          <el-table v-loading="progressLoading" :data="progressList">
            <el-table-column prop="projectNo" label="项目编号" min-width="130" />
            <el-table-column prop="reportTitle" label="标题" min-width="160" />
            <el-table-column prop="progressPercent" label="进度(%)" width="110" />
            <el-table-column label="审核状态" width="130">
              <template #default="{ row }">
                <el-tag :type="getStatusTag(row.reviewStatus as ReviewStatus)">
                  {{ getStatusLabel(row.reviewStatus as ReviewStatus) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="reviewComment" label="审核意见" min-width="180" />
            <el-table-column prop="createdAt" label="提交时间" min-width="160" />
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="变更申请" name="change">
        <el-card>
          <template #header><span class="module-title">提交变更申请</span></template>
          <el-form :model="changeForm" label-width="110px">
            <el-form-item label="项目">
              <el-select v-model="changeForm.projectId" placeholder="请选择项目">
                <el-option
                  v-for="item in projectOptions"
                  :key="item.id"
                  :label="`${item.projectNo} - ${item.projectName}`"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="变更类型">
              <el-input v-model="changeForm.changeType" placeholder="如：延期/成员调整" />
            </el-form-item>
            <el-form-item label="变更原因">
              <el-input v-model="changeForm.changeReason" type="textarea" :rows="4" />
            </el-form-item>
            <el-form-item label="变更前JSON">
              <el-input v-model="changeForm.beforeJson" type="textarea" :rows="3" />
            </el-form-item>
            <el-form-item label="变更后JSON">
              <el-input v-model="changeForm.afterJson" type="textarea" :rows="3" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="submitLoading" @click="submitChange">提交</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="mt-16">
          <template #header><span class="module-title">我的变更申请</span></template>
          <el-table v-loading="changeLoading" :data="changeList">
            <el-table-column prop="projectNo" label="项目编号" min-width="130" />
            <el-table-column prop="changeType" label="类型" width="120" />
            <el-table-column prop="changeReason" label="原因" min-width="200" show-overflow-tooltip />
            <el-table-column label="审核状态" width="130">
              <template #default="{ row }">
                <el-tag :type="getStatusTag(row.reviewStatus as ReviewStatus)">
                  {{ getStatusLabel(row.reviewStatus as ReviewStatus) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="reviewComment" label="审核意见" min-width="180" />
            <el-table-column prop="createdAt" label="提交时间" min-width="160" />
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="申报书" name="taskBook">
        <el-card>
          <template #header><span class="module-title">提交申报书</span></template>
          <el-form :model="taskBookForm" label-width="110px">
            <el-form-item label="项目">
              <el-select v-model="taskBookForm.projectId" placeholder="请选择项目">
                <el-option
                  v-for="item in projectOptions"
                  :key="item.id"
                  :label="`${item.projectNo} - ${item.projectName}`"
                  :value="item.id"
                />
              </el-select>
            </el-form-item>
            <el-form-item label="申报书标题">
              <el-input v-model="taskBookForm.taskTitle" />
            </el-form-item>
            <el-form-item label="申报书内容">
              <el-input v-model="taskBookForm.taskContent" type="textarea" :rows="4" />
            </el-form-item>
            <el-form-item label="附件路径">
              <AttachmentUpload v-model="taskBookForm.filePath" module="task-book" />
            </el-form-item>
            <el-form-item>
              <el-button type="primary" :loading="submitLoading" @click="submitTaskBook">提交申报书</el-button>
            </el-form-item>
          </el-form>
        </el-card>

        <el-card class="mt-16">
          <template #header><span class="module-title">我的申报书</span></template>
          <el-table v-loading="taskBookLoading" :data="taskBookList">
            <el-table-column prop="projectNo" label="项目编号" min-width="130" />
            <el-table-column prop="taskTitle" label="标题" min-width="170" />
            <el-table-column label="审核状态" width="130">
              <template #default="{ row }">
                <el-tag :type="getStatusTag(row.reviewStatus as ReviewStatus)">
                  {{ getStatusLabel(row.reviewStatus as ReviewStatus) }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="reviewComment" label="审核意见" min-width="180" />
            <el-table-column label="附件" width="100">
              <template #default="{ row }">
                <el-link v-if="row.filePath" :href="resolveFileUrl(row.filePath)" target="_blank" type="primary">查看</el-link>
                <span v-else>-</span>
              </template>
            </el-table-column>
            <el-table-column prop="createdAt" label="提交时间" min-width="160" />
          </el-table>
        </el-card>
      </el-tab-pane>

      <el-tab-pane label="通知消息" name="message">
        <el-card>
          <template #header><span class="module-title">审核通知</span></template>
          <el-table v-loading="messageLoading" :data="messageList">
            <template #empty>
              <el-empty :image="emptyImage" description="暂无消息" />
            </template>
            <el-table-column prop="createdAt" label="时间" width="170" />
            <el-table-column label="类型" width="140">
              <template #default="{ row }">
                {{ labelMessageType(row.msgType) }}
              </template>
            </el-table-column>
            <el-table-column prop="content" label="内容" min-width="320" />
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag :type="row.readFlag === 1 ? 'info' : 'danger'">{{ row.readFlag === 1 ? '已读' : '未读' }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column label="操作" width="90">
              <template #default="{ row }">
                <el-button v-if="row.readFlag === 0" link type="primary" @click="markRead(row.id)">标记已读</el-button>
              </template>
            </el-table-column>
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
import {
  pageMessageApi,
  pageStudentChangeApi,
  pageStudentProgressApi,
  pageStudentTaskBookApi,
  readMessageApi,
  studentProjectOptionsApi,
  submitStudentChangeApi,
  submitStudentProgressApi,
  submitStudentTaskBookApi,
  type MessageItem,
  type ProjectOptionItem,
  type ReviewStatus,
  type StudentChangeItem,
  type StudentProgressItem,
  type StudentTaskBookItem
} from '@/api/process';
import { useMessageStore } from '@/store/message';
import { labelMessageType } from '@/utils/labels';
import { resolveFileUrl } from '@/utils/file';

const activeTab = ref('progress');
const messageStore = useMessageStore();
const submitLoading = ref(false);
const progressLoading = ref(false);
const changeLoading = ref(false);
const taskBookLoading = ref(false);
const messageLoading = ref(false);

const projectOptions = ref<ProjectOptionItem[]>([]);
const progressList = ref<StudentProgressItem[]>([]);
const changeList = ref<StudentChangeItem[]>([]);
const taskBookList = ref<StudentTaskBookItem[]>([]);
const messageList = ref<MessageItem[]>([]);

const statusLabel: Record<ReviewStatus, string> = {
  PENDING: '待审核',
  APPROVED: '已通过',
  REJECTED: '已驳回'
};
const statusTag: Record<ReviewStatus, 'warning' | 'success' | 'danger'> = {
  PENDING: 'warning',
  APPROVED: 'success',
  REJECTED: 'danger'
};
const getStatusLabel = (status: ReviewStatus) => statusLabel[status];
const getStatusTag = (status: ReviewStatus) => statusTag[status];

const progressForm = reactive({
  projectId: undefined as number | undefined,
  reportTitle: '',
  reportContent: '',
  progressPercent: 0,
  filePath: ''
});

const changeForm = reactive({
  projectId: undefined as number | undefined,
  changeType: '',
  changeReason: '',
  beforeJson: '',
  afterJson: ''
});

const taskBookForm = reactive({
  projectId: undefined as number | undefined,
  taskTitle: '',
  taskContent: '',
  filePath: ''
});

const loadProjectOptions = async () => {
  const { data } = await studentProjectOptionsApi();
  if (data.code === 200) {
    projectOptions.value = data.data || [];
  }
};

const loadProgress = async () => {
  try {
    progressLoading.value = true;
    const { data } = await pageStudentProgressApi({ page: 1, size: 50 });
    if (data.code === 200) progressList.value = data.data.list || [];
  } finally {
    progressLoading.value = false;
  }
};

const loadChange = async () => {
  try {
    changeLoading.value = true;
    const { data } = await pageStudentChangeApi({ page: 1, size: 50 });
    if (data.code === 200) changeList.value = data.data.list || [];
  } finally {
    changeLoading.value = false;
  }
};

const loadMessages = async () => {
  try {
    messageLoading.value = true;
    const { data } = await pageMessageApi({ page: 1, size: 50 });
    if (data.code === 200) messageList.value = data.data.list || [];
  } finally {
    messageLoading.value = false;
  }
};

const loadTaskBook = async () => {
  try {
    taskBookLoading.value = true;
    const { data } = await pageStudentTaskBookApi({ page: 1, size: 50 });
    if (data.code === 200) taskBookList.value = data.data.list || [];
  } finally {
    taskBookLoading.value = false;
  }
};

const submitProgress = async () => {
  if (!progressForm.projectId || !progressForm.reportTitle.trim() || !progressForm.reportContent.trim()) {
    ElMessage.error('请完整填写进度报告');
    return;
  }
  try {
    submitLoading.value = true;
    const { data } = await submitStudentProgressApi({
      projectId: progressForm.projectId,
      reportTitle: progressForm.reportTitle.trim(),
      reportContent: progressForm.reportContent.trim(),
      progressPercent: progressForm.progressPercent,
      filePath: progressForm.filePath.trim() || undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '提交失败');
      return;
    }
    ElMessage.success('进度报告提交成功');
    progressForm.reportTitle = '';
    progressForm.reportContent = '';
    progressForm.progressPercent = 0;
    progressForm.filePath = '';
    await loadProgress();
  } catch (_error) {
    ElMessage.error('提交失败');
  } finally {
    submitLoading.value = false;
  }
};

const submitChange = async () => {
  if (!changeForm.projectId || !changeForm.changeType.trim() || !changeForm.changeReason.trim()) {
    ElMessage.error('请完整填写变更申请');
    return;
  }
  try {
    submitLoading.value = true;
    const { data } = await submitStudentChangeApi({
      projectId: changeForm.projectId,
      changeType: changeForm.changeType.trim(),
      changeReason: changeForm.changeReason.trim(),
      beforeJson: changeForm.beforeJson.trim() || undefined,
      afterJson: changeForm.afterJson.trim() || undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '提交失败');
      return;
    }
    ElMessage.success('变更申请提交成功');
    changeForm.changeType = '';
    changeForm.changeReason = '';
    changeForm.beforeJson = '';
    changeForm.afterJson = '';
    await loadChange();
  } catch (_error) {
    ElMessage.error('提交失败');
  } finally {
    submitLoading.value = false;
  }
};

const submitTaskBook = async () => {
  if (!taskBookForm.projectId || !taskBookForm.taskTitle.trim() || !taskBookForm.taskContent.trim()) {
    ElMessage.error('请完整填写申报书');
    return;
  }
  try {
    submitLoading.value = true;
    const { data } = await submitStudentTaskBookApi({
      projectId: taskBookForm.projectId,
      taskTitle: taskBookForm.taskTitle.trim(),
      taskContent: taskBookForm.taskContent.trim(),
      filePath: taskBookForm.filePath.trim() || undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '提交失败');
      return;
    }
    ElMessage.success('申报书提交成功');
    taskBookForm.taskTitle = '';
    taskBookForm.taskContent = '';
    taskBookForm.filePath = '';
    await loadTaskBook();
  } catch (_error) {
    ElMessage.error('提交失败');
  } finally {
    submitLoading.value = false;
  }
};

const markRead = async (id: number) => {
  const { data } = await readMessageApi(id);
  if (data.code === 200) {
    ElMessage.success('已标记已读');
    await loadMessages();
    await messageStore.fetchUnreadCount();
  } else {
    ElMessage.error(data.message || '操作失败');
  }
};

onMounted(async () => {
  await loadProjectOptions();
  await loadProgress();
  await loadChange();
  await loadTaskBook();
  await loadMessages();
  await messageStore.fetchUnreadCount();
});
</script>

<style scoped lang="scss">
.mt-16 {
  margin-top: var(--ui-space-16);
}
</style>
