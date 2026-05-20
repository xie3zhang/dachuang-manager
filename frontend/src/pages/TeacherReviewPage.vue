<template>
  <div class="teacher-review-page">
    <el-card>
      <template #header>
        <span class="module-title">教师评审</span>
      </template>

      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="审核状态">
          <el-select v-model="query.reviewStatus" clearable placeholder="全部状态">
            <el-option label="待审核" value="PENDING" />
            <el-option label="已通过" value="APPROVED" />
            <el-option label="已驳回" value="REJECTED" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">查询</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="tableData">
        <template #empty>
          <el-empty :image="emptyImage" description="暂无待评审数据" />
        </template>
        <el-table-column prop="projectNo" label="项目编号" min-width="130" />
        <el-table-column prop="projectName" label="项目名称" min-width="180" />
        <el-table-column prop="submitterUsername" label="提交人" min-width="110" />
        <el-table-column label="类型" width="110">
          <template #default="{ row }">
            <el-tag :type="getReviewTypeTag(row.reviewType)">
              {{ labelReviewType(row.reviewType) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="summary" label="摘要" min-width="220" show-overflow-tooltip />
        <el-table-column label="状态" width="110">
          <template #default="{ row }">
            <el-tag :type="getStatusTag(row.reviewStatus as ReviewStatus)">
              {{ getStatusLabel(row.reviewStatus as ReviewStatus) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="submittedAt" label="提交时间" min-width="170" />
        <el-table-column label="操作" width="160">
          <template #default="{ row }">
            <el-button link type="primary" @click="openDetail(row)">详情</el-button>
            <el-button v-if="row.reviewStatus === 'PENDING'" link type="primary" @click="openDialog(row)">评审</el-button>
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

    <el-dialog v-model="reviewDialog.visible" title="提交评审" width="480px">
      <el-form label-width="90px">
        <el-form-item label="项目">
          <span>{{ reviewDialog.projectName }}</span>
        </el-form-item>
        <el-form-item v-if="reviewDialog.reviewType === 'CLOSURE'" label="结题评分">
          <el-input-number v-model="reviewDialog.finalScore" :min="0" :max="100" :precision="2" />
        </el-form-item>
        <el-form-item label="结论">
          <el-radio-group v-model="reviewDialog.reviewResult">
            <el-radio value="APPROVED">通过</el-radio>
            <el-radio value="REJECTED">驳回</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="意见">
          <el-input
            v-model="reviewDialog.reviewComment"
            type="textarea"
            :rows="4"
            :placeholder="reviewDialog.reviewResult === 'REJECTED' ? '驳回必须填写原因' : '可选'"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="reviewDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitReview">提交</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="detailDialog.visible" title="评审详情" width="760px">
      <template v-if="detailDialog.data">
        <el-descriptions :column="2" border>
          <el-descriptions-item label="项目编号">{{ detailDialog.data.projectNo }}</el-descriptions-item>
          <el-descriptions-item label="项目名称">{{ detailDialog.data.projectName }}</el-descriptions-item>
          <el-descriptions-item label="提交人">{{ detailDialog.data.leaderUsername }}</el-descriptions-item>
          <el-descriptions-item label="类型">
            {{ labelReviewType(detailDialog.data.reviewType) }}
          </el-descriptions-item>
          <el-descriptions-item label="状态">{{ getStatusLabel(detailDialog.data.reviewStatus) }}</el-descriptions-item>
          <el-descriptions-item label="提交时间">{{ detailDialog.data.submittedAt }}</el-descriptions-item>
          <el-descriptions-item label="审核意见">{{ detailDialog.data.reviewComment || '-' }}</el-descriptions-item>
          <el-descriptions-item label="附件">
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
        <template v-if="detailDialog.data.reviewType === 'PROGRESS'">
          <h4 class="module-title">报告标题</h4>
          <p class="text-secondary content-block">{{ detailDialog.data.reportTitle || '-' }}</p>
          <h4 class="module-title">进度百分比</h4>
          <p class="text-secondary content-block">{{ detailDialog.data.progressPercent ?? 0 }}%</p>
          <h4 class="module-title">报告内容</h4>
          <p class="text-secondary content-block">{{ detailDialog.data.reportContent || '-' }}</p>
        </template>
        <template v-else-if="detailDialog.data.reviewType === 'CHANGE'">
          <h4 class="module-title">变更类型</h4>
          <p class="text-secondary content-block">{{ detailDialog.data.changeType || '-' }}</p>
          <h4 class="module-title">变更原因</h4>
          <p class="text-secondary content-block">{{ detailDialog.data.changeReason || '-' }}</p>
          <h4 class="module-title">变更前</h4>
          <p class="text-secondary content-block">{{ detailDialog.data.beforeJson || '-' }}</p>
          <h4 class="module-title">变更后</h4>
          <p class="text-secondary content-block">{{ detailDialog.data.afterJson || '-' }}</p>
        </template>
        <template v-else-if="detailDialog.data.reviewType === 'TASK_BOOK'">
          <h4 class="module-title">申报书标题</h4>
          <p class="text-secondary content-block">{{ detailDialog.data.taskTitle || '-' }}</p>
          <h4 class="module-title">申报书内容</h4>
          <p class="text-secondary content-block">{{ detailDialog.data.taskContent || '-' }}</p>
        </template>
        <template v-else>
          <h4 class="module-title">结题评分</h4>
          <p class="text-secondary content-block">{{ detailDialog.data.finalScore ?? '-' }}</p>
          <h4 class="module-title">结题总结</h4>
          <p class="text-secondary content-block">{{ detailDialog.data.closureSummary || '-' }}</p>
        </template>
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
  pageTeacherReviewApi,
  teacherReviewDetailApi,
  submitTeacherReviewApi,
  type TeacherReviewDetailItem,
  type TeacherReviewTaskItem,
  type ReviewStatus,
  type ReviewType
} from '@/api/process';
import { resolveFileUrl } from '@/utils/file';
import { labelReviewType } from '@/utils/labels';

const loading = ref(false);
const submitLoading = ref(false);
const total = ref(0);
const tableData = ref<TeacherReviewTaskItem[]>([]);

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
const reviewTypeTagMap: Record<ReviewType, 'primary' | 'warning' | 'success' | 'info'> = {
  PROGRESS: 'primary',
  CHANGE: 'warning',
  TASK_BOOK: 'success',
  CLOSURE: 'info'
};
const getReviewTypeTag = (reviewType: ReviewType) => reviewTypeTagMap[reviewType];

const query = reactive({
  page: 1,
  size: 10,
  reviewStatus: '' as ReviewStatus | ''
});

const reviewDialog = reactive({
  visible: false,
  reviewType: 'PROGRESS' as ReviewType,
  targetId: 0,
  projectName: '',
  reviewResult: 'APPROVED' as 'APPROVED' | 'REJECTED',
  reviewComment: '',
  finalScore: undefined as number | undefined
});

const detailDialog = reactive({
  visible: false,
  data: null as TeacherReviewDetailItem | null
});

const loadData = async () => {
  try {
    loading.value = true;
    const { data } = await pageTeacherReviewApi({
      page: query.page,
      size: query.size,
      reviewStatus: query.reviewStatus || undefined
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
  query.reviewStatus = '';
  await loadData();
};

const openDialog = (row: TeacherReviewTaskItem) => {
  reviewDialog.visible = true;
  reviewDialog.reviewType = row.reviewType;
  reviewDialog.targetId = row.targetId;
  reviewDialog.projectName = row.projectName;
  reviewDialog.reviewResult = 'APPROVED';
  reviewDialog.reviewComment = '';
  reviewDialog.finalScore = undefined;
};

const openDetail = async (row: TeacherReviewTaskItem) => {
  const { data } = await teacherReviewDetailApi({
    reviewType: row.reviewType,
    targetId: row.targetId
  });
  if (data.code !== 200) {
    ElMessage.error(data.message || '详情加载失败');
    return;
  }
  detailDialog.data = data.data;
  detailDialog.visible = true;
};

const submitReview = async () => {
  if (reviewDialog.reviewResult === 'REJECTED' && !reviewDialog.reviewComment.trim()) {
    ElMessage.error('驳回必须填写原因');
    return;
  }
  try {
    submitLoading.value = true;
    const { data } = await submitTeacherReviewApi({
      reviewType: reviewDialog.reviewType,
      targetId: reviewDialog.targetId,
      reviewResult: reviewDialog.reviewResult,
      reviewComment: reviewDialog.reviewComment.trim() || undefined,
      finalScore: reviewDialog.reviewType === 'CLOSURE' ? reviewDialog.finalScore : undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '提交失败');
      return;
    }
    ElMessage.success('评审提交成功');
    reviewDialog.visible = false;
    await loadData();
  } catch (_error) {
    ElMessage.error('提交失败');
  } finally {
    submitLoading.value = false;
  }
};

onMounted(() => {
  void loadData();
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
