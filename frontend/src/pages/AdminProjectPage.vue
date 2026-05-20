<template>
  <div class="admin-project-page">
    <el-card>
      <template #header>
        <span class="module-title">项目管理</span>
      </template>

      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="query.keyword" placeholder="项目名称/编号/学院" clearable @keyup.enter="onSearch" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.statusCode" clearable placeholder="全部状态">
            <el-option v-for="item in statusOptions" :key="item.value" :label="item.label" :value="item.value" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">查询</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="tableData">
        <template #empty>
          <el-empty :image="emptyImage" description="暂无项目数据" />
        </template>
        <el-table-column prop="projectNo" label="项目编号" min-width="140" />
        <el-table-column prop="projectName" label="项目名称" min-width="180" />
        <el-table-column prop="leaderUsername" label="负责人" min-width="120" />
        <el-table-column prop="expertUsername" label="专家" min-width="120" />
        <el-table-column label="状态" width="140">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.statusCode as ProjectStatusCode)">
              {{ getStatusLabel(row.statusCode as ProjectStatusCode) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" min-width="170" />
        <el-table-column label="操作" width="320" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row.id)">详情</el-button>
            <el-button link type="primary" @click="exportWord(row.id)">导出Word</el-button>
            <el-button link type="primary" @click="openStatusDialog(row)">状态变更</el-button>
            <el-button link type="primary" @click="openExpertDialog(row)">分配专家</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div class="pager">
        <el-pagination
          v-model:current-page="query.page"
          v-model:page-size="query.size"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          :page-sizes="[10, 20, 50]"
          @size-change="loadData"
          @current-change="loadData"
        />
      </div>
    </el-card>

    <el-dialog v-model="detailDialog.visible" title="项目详情" width="900px">
      <template v-if="detailDialog.data">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="项目编号">{{ detailDialog.data.project.projectNo }}</el-descriptions-item>
          <el-descriptions-item label="项目名称">{{ detailDialog.data.project.projectName }}</el-descriptions-item>
          <el-descriptions-item label="负责人">{{ detailDialog.data.project.leaderUsername }}</el-descriptions-item>
          <el-descriptions-item label="专家">{{ detailDialog.data.project.expertUsername || '-' }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTag(detailDialog.data.project.statusCode)">
              {{ getStatusLabel(detailDialog.data.project.statusCode) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="学院">{{ detailDialog.data.project.collegeName }}</el-descriptions-item>
          <el-descriptions-item label="项目附件">
            <el-link
              v-if="detailDialog.data.filePath"
              type="primary"
              :href="resolveFileUrl(detailDialog.data.filePath)"
              target="_blank"
            >
              查看附件
            </el-link>
            <span v-else>-</span>
          </el-descriptions-item>
        </el-descriptions>
        <el-divider />
        <h4 class="module-title">申报内容</h4>
        <p class="text-secondary content-block">{{ detailDialog.data.applyContent || '-' }}</p>
        <h4 class="module-title">创新点</h4>
        <p class="text-secondary content-block">{{ detailDialog.data.innovationPoint || '-' }}</p>
        <h4 class="module-title">预期成果</h4>
        <p class="text-secondary content-block">{{ detailDialog.data.expectedResult || '-' }}</p>
        <el-divider />
        <h4 class="module-title">状态流转日志</h4>
        <el-table :data="detailDialog.data.statusLogs" size="small">
          <el-table-column prop="createdAt" label="时间" min-width="160" />
          <el-table-column label="变更" min-width="180">
            <template #default="{ row }">
              {{ row.fromStatus ? getStatusLabel(row.fromStatus as ProjectStatusCode) : '初始' }}
              →
              {{ getStatusLabel(row.toStatus as ProjectStatusCode) }}
            </template>
          </el-table-column>
          <el-table-column prop="operatorUsername" label="操作人" min-width="120" />
          <el-table-column prop="remark" label="备注" min-width="220" />
        </el-table>
      </template>
      <template #footer>
        <el-button type="primary" plain @click="detailDialog.data && exportWord(detailDialog.data.project.id)">导出Word</el-button>
        <el-button @click="detailDialog.visible = false">关闭</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="statusDialog.visible" title="状态变更" width="440px">
      <el-form label-width="100px">
        <el-form-item label="项目编号">
          <span>{{ statusDialog.projectNo }}</span>
        </el-form-item>
        <el-form-item label="当前状态">
          <el-tag :type="getStatusTag(statusDialog.currentStatus)">{{ getStatusLabel(statusDialog.currentStatus) }}</el-tag>
        </el-form-item>
        <el-form-item label="目标状态">
          <el-select v-model="statusDialog.targetStatus" placeholder="请选择">
            <el-option
              v-for="item in nextStatusOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="备注">
          <el-input v-model="statusDialog.remark" type="textarea" :rows="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="statusDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitStatus">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="expertDialog.visible" title="分配专家" width="420px">
      <el-form label-width="100px">
        <el-form-item label="项目编号">
          <span>{{ expertDialog.projectNo }}</span>
        </el-form-item>
        <el-form-item label="专家用户">
          <el-select v-model="expertDialog.expertUserId" filterable placeholder="请选择教师">
            <el-option
              v-for="item in teacherOptions"
              :key="item.id"
              :label="item.realName ? `${item.username}(${item.realName})` : item.username"
              :value="item.id"
            />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="expertDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitExpert">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import {
  adminProjectAssignExpertApi,
  adminProjectDetailApi,
  adminProjectExportWordApi,
  adminProjectPageApi,
  adminProjectStatusApi,
  type ProjectDetail,
  type ProjectListItem,
  type ProjectStatusCode
} from '@/api/project';
import { pageAdminUsersApi, type AdminUserItem } from '@/api/admin-user';
import { resolveFileUrl } from '@/utils/file';

const loading = ref(false);
const submitLoading = ref(false);
const total = ref(0);
const tableData = ref<ProjectListItem[]>([]);
const teacherOptions = ref<AdminUserItem[]>([]);

const statusLabelMap: Record<ProjectStatusCode, string> = {
  SUBMITTED: '已提交',
  UNDER_REVIEW: '审核中',
  APPROVED: '已通过',
  CLOSED: '已结题',
  TERMINATED: '已终止'
};

const statusRankMap: Record<ProjectStatusCode, number> = {
  SUBMITTED: 1,
  UNDER_REVIEW: 2,
  APPROVED: 3,
  CLOSED: 4,
  TERMINATED: 5
};

const statusTagMap: Record<ProjectStatusCode, 'primary' | 'warning' | 'success' | 'info' | 'danger'> = {
  SUBMITTED: 'primary',
  UNDER_REVIEW: 'warning',
  APPROVED: 'success',
  CLOSED: 'info',
  TERMINATED: 'danger'
};

const getStatusLabel = (statusCode: ProjectStatusCode) => statusLabelMap[statusCode];
const getStatusTag = (statusCode: ProjectStatusCode) => statusTagMap[statusCode];

const statusOptions = Object.entries(statusLabelMap).map(([value, label]) => ({
  value: value as ProjectStatusCode,
  label
}));

const query = reactive({
  page: 1,
  size: 10,
  keyword: '',
  statusCode: '' as ProjectStatusCode | ''
});

const detailDialog = reactive({
  visible: false,
  data: null as ProjectDetail | null
});

const statusDialog = reactive({
  visible: false,
  projectId: 0,
  projectNo: '',
  currentStatus: 'SUBMITTED' as ProjectStatusCode,
  targetStatus: '' as ProjectStatusCode | '',
  remark: ''
});

const expertDialog = reactive({
  visible: false,
  projectId: 0,
  projectNo: '',
  expertUserId: undefined as number | undefined
});

const nextStatusOptions = computed(() =>
  statusOptions.filter((item) => statusRankMap[item.value] > statusRankMap[statusDialog.currentStatus])
);

const loadData = async () => {
  try {
    loading.value = true;
    const { data } = await adminProjectPageApi({
      page: query.page,
      size: query.size,
      keyword: query.keyword || undefined,
      statusCode: query.statusCode || undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '加载失败');
      return;
    }
    tableData.value = data.data.list || [];
    total.value = data.data.total || 0;
  } catch (_error) {
    ElMessage.error('加载失败');
  } finally {
    loading.value = false;
  }
};

const loadTeacherOptions = async () => {
  try {
    const { data } = await pageAdminUsersApi({
      page: 1,
      size: 200,
      roleCode: 'teacher'
    });
    if (data.code === 200) {
      teacherOptions.value = data.data.list || [];
    }
  } catch (_error) {
    // ignore
  }
};

const onSearch = async () => {
  query.page = 1;
  await loadData();
};

const onReset = async () => {
  query.page = 1;
  query.size = 10;
  query.keyword = '';
  query.statusCode = '';
  await loadData();
};

const openDetail = async (id: number) => {
  try {
    const { data } = await adminProjectDetailApi(id);
    if (data.code !== 200) {
      ElMessage.error(data.message || '详情加载失败');
      return;
    }
    detailDialog.data = data.data;
    detailDialog.visible = true;
  } catch (_error) {
    ElMessage.error('详情加载失败');
  }
};

const openStatusDialog = (row: ProjectListItem) => {
  statusDialog.visible = true;
  statusDialog.projectId = row.id;
  statusDialog.projectNo = row.projectNo;
  statusDialog.currentStatus = row.statusCode;
  statusDialog.targetStatus = '';
  statusDialog.remark = '';
};

const submitStatus = async () => {
  if (!statusDialog.targetStatus) {
    ElMessage.error('请选择目标状态');
    return;
  }
  try {
    submitLoading.value = true;
    const { data } = await adminProjectStatusApi(statusDialog.projectId, {
      statusCode: statusDialog.targetStatus,
      remark: statusDialog.remark || undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '状态变更失败');
      return;
    }
    ElMessage.success('状态变更成功');
    statusDialog.visible = false;
    await loadData();
  } catch (_error) {
    ElMessage.error('状态变更失败');
  } finally {
    submitLoading.value = false;
  }
};

const openExpertDialog = (row: ProjectListItem) => {
  expertDialog.visible = true;
  expertDialog.projectId = row.id;
  expertDialog.projectNo = row.projectNo;
  expertDialog.expertUserId = row.expertUserId;
};

const submitExpert = async () => {
  if (!expertDialog.expertUserId) {
    ElMessage.error('请选择专家');
    return;
  }
  try {
    submitLoading.value = true;
    const { data } = await adminProjectAssignExpertApi(expertDialog.projectId, {
      expertUserId: expertDialog.expertUserId
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '分配专家失败');
      return;
    }
    ElMessage.success('分配专家成功');
    expertDialog.visible = false;
    await loadData();
  } catch (_error) {
    ElMessage.error('分配专家失败');
  } finally {
    submitLoading.value = false;
  }
};

const exportWord = async (projectId: number) => {
  try {
    const response = await adminProjectExportWordApi(projectId);
    const blob = new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = `project-apply-${projectId}.docx`;
    link.click();
    URL.revokeObjectURL(url);
    ElMessage.success('导出成功');
  } catch (_error) {
    ElMessage.error('导出失败');
  }
};

onMounted(() => {
  void loadData();
  void loadTeacherOptions();
});
</script>

<style scoped lang="scss">
.search-form {
  margin-bottom: var(--ui-space-8);
}

.pager {
  margin-top: var(--ui-space-16);
  display: flex;
  justify-content: flex-end;
}

.content-block {
  margin: var(--ui-space-12) 0 var(--ui-space-16);
  white-space: pre-wrap;
}
</style>
