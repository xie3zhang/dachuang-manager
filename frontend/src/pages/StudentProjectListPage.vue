<template>
  <div class="student-project-list-page">
    <el-card>
      <template #header>
        <div class="header-row">
          <span class="module-title">我的项目</span>
          <el-button type="primary" @click="goApply()">新建申报</el-button>
        </div>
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
        <el-table-column label="级别" width="120">
          <template #default="{ row }">
            {{ labelProjectLevel(row.levelCode) }}
          </template>
        </el-table-column>
        <el-table-column prop="collegeName" label="学院" min-width="140" />
        <el-table-column prop="budget" label="预算" width="120" />
        <el-table-column label="状态" width="150">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.statusCode as ProjectStatusCode)">
              {{ getStatusLabel(row.statusCode as ProjectStatusCode) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="updatedAt" label="更新时间" min-width="170" />
        <el-table-column label="操作" width="260" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row.id)">详情</el-button>
            <el-button link type="primary" @click="exportWord(row.id)">导出Word</el-button>
            <el-button
              v-if="row.statusCode === 'SUBMITTED'"
              link
              type="primary"
              @click="goApply(row.id)"
            >
              编辑
            </el-button>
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

    <el-dialog v-model="detailDialog.visible" title="项目详情" width="860px">
      <template v-if="detailDialog.data">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="项目编号">{{ detailDialog.data.project.projectNo }}</el-descriptions-item>
          <el-descriptions-item label="项目名称">{{ detailDialog.data.project.projectName }}</el-descriptions-item>
          <el-descriptions-item label="项目级别">{{ labelProjectLevel(detailDialog.data.project.levelCode) }}</el-descriptions-item>
          <el-descriptions-item label="学科">{{ detailDialog.data.project.disciplineCode }}</el-descriptions-item>
          <el-descriptions-item label="学院">{{ detailDialog.data.project.collegeName }}</el-descriptions-item>
          <el-descriptions-item label="状态">
            <el-tag :type="getStatusTag(detailDialog.data.project.statusCode)">
              {{ getStatusLabel(detailDialog.data.project.statusCode) }}
            </el-tag>
          </el-descriptions-item>
          <el-descriptions-item label="开始时间">{{ detailDialog.data.project.startDate }}</el-descriptions-item>
          <el-descriptions-item label="结束时间">{{ detailDialog.data.project.endDate }}</el-descriptions-item>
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
          <el-table-column prop="remark" label="备注" min-width="200" />
        </el-table>
      </template>
      <template #footer>
        <el-button @click="detailDialog.visible = false">关闭</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import {
  studentProjectDetailApi,
  studentProjectExportWordApi,
  studentProjectPageApi,
  type ProjectDetail,
  type ProjectListItem,
  type ProjectStatusCode
} from '@/api/project';
import { useRouter } from 'vue-router';
import { labelProjectLevel } from '@/utils/labels';

const router = useRouter();
const loading = ref(false);
const total = ref(0);
const tableData = ref<ProjectListItem[]>([]);

const statusLabelMap: Record<ProjectStatusCode, string> = {
  SUBMITTED: '已提交',
  UNDER_REVIEW: '审核中',
  APPROVED: '已通过',
  CLOSED: '已结题',
  TERMINATED: '已终止'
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

const loadData = async () => {
  try {
    loading.value = true;
    const { data } = await studentProjectPageApi({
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

const goApply = (id?: number) => {
  if (id) {
    void router.push({ path: '/student/project/apply', query: { id: String(id) } });
    return;
  }
  void router.push('/student/project/apply');
};

const openDetail = async (id: number) => {
  try {
    const { data } = await studentProjectDetailApi(id);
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

const exportWord = async (id: number) => {
  try {
    const response = await studentProjectExportWordApi(id);
    const blob = new Blob([response.data], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.href = url;
    link.download = `project-apply-${id}.docx`;
    link.click();
    URL.revokeObjectURL(url);
    ElMessage.success('导出成功');
  } catch (_error) {
    ElMessage.error('导出失败');
  }
};

onMounted(() => {
  void loadData();
});
</script>

<style scoped lang="scss">
.header-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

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
