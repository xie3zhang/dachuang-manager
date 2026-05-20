<template>
  <div class="admin-workflow-page">
    <el-card>
      <template #header>
        <div class="header-row">
          <span class="module-title">流程节点配置</span>
          <el-button type="primary" @click="openCreateDialog">新增节点</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="节点编码">
          <el-input v-model="query.nodeCode" clearable placeholder="如 PROJECT_APPLY" />
        </el-form-item>
        <el-form-item label="节点名称">
          <el-input v-model="query.nodeName" clearable placeholder="请输入名称" />
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.enabled" clearable placeholder="全部">
            <el-option label="启用" :value="1" />
            <el-option label="停用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="loadTableData">查询</el-button>
          <el-button @click="resetQuery">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="tableLoading" :data="tableData">
        <template #empty>
          <el-empty :image="emptyImage" description="暂无流程节点配置" />
        </template>
        <el-table-column prop="nodeCode" label="节点编码" min-width="140" />
        <el-table-column label="节点名称" min-width="150">
          <template #default="{ row }">
            {{ resolveNodeName(row.nodeCode, row.nodeName) }}
          </template>
        </el-table-column>
        <el-table-column label="时间窗口" min-width="280">
          <template #default="{ row }">
            {{ row.startTime }} ~ {{ row.endTime }}
          </template>
        </el-table-column>
        <el-table-column label="状态" width="100">
          <template #default="{ row }">
            <el-tag :type="row.enabled === 1 ? 'success' : 'info'">{{ row.enabled === 1 ? '启用' : '停用' }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="ruleJson" label="规则JSON" min-width="220" show-overflow-tooltip />
        <el-table-column prop="updatedAt" label="更新时间" min-width="170" />
        <el-table-column label="操作" width="160" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="danger" @click="removeNode(row.id)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>

    <el-dialog v-model="formDialogVisible" :title="formMode === 'create' ? '新增流程节点' : '编辑流程节点'" width="640px">
      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-form-item label="节点编码" prop="nodeCode">
          <el-input v-model="form.nodeCode" placeholder="仅字母数字下划线" />
        </el-form-item>
        <el-form-item label="节点名称" prop="nodeName">
          <el-input v-model="form.nodeName" placeholder="请输入节点名称" />
        </el-form-item>
        <el-form-item label="启用状态" prop="enabled">
          <el-switch v-model="enabledSwitch" />
        </el-form-item>
        <el-form-item label="时间窗口" prop="timeRange">
          <el-date-picker
            v-model="timeRange"
            type="datetimerange"
            value-format="YYYY-MM-DD HH:mm:ss"
            range-separator="至"
            start-placeholder="开始时间"
            end-placeholder="结束时间"
          />
        </el-form-item>
        <el-form-item label="规则JSON">
          <el-input v-model="form.ruleJson" type="textarea" :rows="4" placeholder="默认 {}" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="formDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitForm">保存</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import {
  createWorkflowConfigApi,
  deleteWorkflowConfigApi,
  pageWorkflowConfigApi,
  updateWorkflowConfigApi,
  type WorkflowConfigItem
} from '@/api/workflow';

const tableLoading = ref(false);
const submitLoading = ref(false);
const formDialogVisible = ref(false);
const formMode = ref<'create' | 'edit'>('create');
const editingId = ref<number | null>(null);
const tableData = ref<WorkflowConfigItem[]>([]);
const formRef = ref<FormInstance>();

const nodeNameMap: Record<string, string> = {
  PROJECT_APPLY: '项目申报窗口',
  PROGRESS_REPORT: '进度报告窗口',
  PROJECT_CHANGE: '变更申请窗口',
  TEACHER_REVIEW: '教师评审窗口',
  GUIDANCE_LOG: '指导日志窗口',
  CLOSURE_SUBMIT: '结题与成果窗口',
  TASK_BOOK_SUBMIT: '申报书提交窗口'
};

const query = reactive({
  nodeCode: '',
  nodeName: '',
  enabled: undefined as number | undefined
});

const form = reactive({
  nodeCode: '',
  nodeName: '',
  enabled: 1 as 0 | 1,
  startTime: '',
  endTime: '',
  ruleJson: '{}'
});

const timeRange = ref<[string, string] | []>([]);
const enabledSwitch = computed({
  get: () => form.enabled === 1,
  set: (value: boolean) => {
    form.enabled = value ? 1 : 0;
  }
});

const rules: FormRules = {
  nodeCode: [{ required: true, message: '请输入节点编码', trigger: 'blur' }],
  nodeName: [{ required: true, message: '请输入节点名称', trigger: 'blur' }],
  timeRange: [
    {
      validator: (_rule, _value, callback) => {
        if (!Array.isArray(timeRange.value) || timeRange.value.length !== 2) {
          callback(new Error('请选择时间窗口'));
          return;
        }
        callback();
      },
      trigger: 'change'
    }
  ]
};

const loadTableData = async () => {
  try {
    tableLoading.value = true;
    const { data } = await pageWorkflowConfigApi({
      page: 1,
      size: 100,
      nodeCode: query.nodeCode.trim() || undefined,
      nodeName: query.nodeName.trim() || undefined,
      enabled: query.enabled
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '加载失败');
      return;
    }
    tableData.value = data.data.list || [];
  } finally {
    tableLoading.value = false;
  }
};

const resetQuery = async () => {
  query.nodeCode = '';
  query.nodeName = '';
  query.enabled = undefined;
  await loadTableData();
};

const resetForm = () => {
  form.nodeCode = '';
  form.nodeName = '';
  form.enabled = 1;
  form.startTime = '';
  form.endTime = '';
  form.ruleJson = '{}';
  timeRange.value = [];
};

const openCreateDialog = () => {
  formMode.value = 'create';
  editingId.value = null;
  resetForm();
  formDialogVisible.value = true;
};

const openEditDialog = (item: WorkflowConfigItem) => {
  formMode.value = 'edit';
  editingId.value = item.id;
  form.nodeCode = item.nodeCode;
  form.nodeName = resolveNodeName(item.nodeCode, item.nodeName);
  form.enabled = item.enabled;
  form.startTime = item.startTime;
  form.endTime = item.endTime;
  form.ruleJson = item.ruleJson || '{}';
  timeRange.value = [item.startTime, item.endTime];
  formDialogVisible.value = true;
};

const resolveNodeName = (nodeCode?: string, nodeName?: string) => {
  const code = (nodeCode || '').trim().toUpperCase();
  return nodeNameMap[code] || nodeName || '-';
};

const submitForm = async () => {
  if (!formRef.value) return;
  await formRef.value.validate();

  if (!Array.isArray(timeRange.value) || timeRange.value.length !== 2) {
    ElMessage.error('请选择时间窗口');
    return;
  }
  const [startTime, endTime] = timeRange.value;
  const payload = {
    nodeCode: form.nodeCode.trim(),
    nodeName: form.nodeName.trim(),
    enabled: form.enabled,
    startTime,
    endTime,
    ruleJson: form.ruleJson.trim() || '{}'
  };

  try {
    submitLoading.value = true;
    const resp =
      formMode.value === 'create'
        ? await createWorkflowConfigApi(payload)
        : await updateWorkflowConfigApi(editingId.value as number, payload);
    if (resp.data.code !== 200) {
      ElMessage.error(resp.data.message || '保存失败');
      return;
    }
    ElMessage.success('保存成功，流程配置已即时生效');
    formDialogVisible.value = false;
    await loadTableData();
  } finally {
    submitLoading.value = false;
  }
};

const removeNode = async (id: number) => {
  try {
    await ElMessageBox.confirm('删除后该流程节点将不可用，确认继续？', '删除确认', {
      type: 'warning'
    });
    const { data } = await deleteWorkflowConfigApi(id);
    if (data.code !== 200) {
      ElMessage.error(data.message || '删除失败');
      return;
    }
    ElMessage.success('删除成功');
    await loadTableData();
  } catch (_error) {
    // User cancelled.
  }
};

void loadTableData();
</script>

<style scoped lang="scss">
.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.search-form {
  margin-bottom: var(--ui-space-8);
}
</style>
