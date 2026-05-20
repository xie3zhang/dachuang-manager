<template>
  <div class="student-fund-usage-page">
    <el-card>
      <template #header><span class="module-title">经费使用登记</span></template>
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
        <el-form-item label="支出类型">
          <el-select v-model="form.usageType" placeholder="请选择">
            <el-option label="材料采购" value="MATERIAL" />
            <el-option label="调研差旅" value="TRAVEL" />
            <el-option label="会议交流" value="MEETING" />
            <el-option label="外包服务" value="SERVICE" />
            <el-option label="设备购置" value="DEVICE" />
            <el-option label="其他" value="OTHER" />
          </el-select>
        </el-form-item>
        <el-form-item label="支出金额">
          <el-input-number v-model="form.amount" :min="0.01" :precision="2" />
        </el-form-item>
        <el-form-item label="支出日期">
          <el-date-picker v-model="form.usageDate" type="date" value-format="YYYY-MM-DD" />
        </el-form-item>
        <el-form-item label="支出说明">
          <el-input v-model="form.description" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="凭证附件">
          <AttachmentUpload v-model="form.voucherPath" module="fund-voucher" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" :loading="submitLoading" @click="submit">提交登记</el-button>
        </el-form-item>
      </el-form>
    </el-card>

    <el-card class="mt-16">
      <template #header><span class="module-title">我的经费记录</span></template>
      <el-table v-loading="loading" :data="tableData">
        <template #empty>
          <el-empty :image="emptyImage" description="暂无经费记录" />
        </template>
        <el-table-column prop="projectNo" label="项目编号" min-width="130" />
        <el-table-column label="支出类型" width="120">
          <template #default="{ row }">
            {{ labelFundUsageType(row.usageType) }}
          </template>
        </el-table-column>
        <el-table-column prop="amount" label="金额" width="110" />
        <el-table-column prop="usageDate" label="日期" width="120" />
        <el-table-column prop="description" label="说明" min-width="220" show-overflow-tooltip />
        <el-table-column label="凭证" width="100">
          <template #default="{ row }">
            <el-link v-if="row.voucherPath" :href="resolveFileUrl(row.voucherPath)" target="_blank" type="primary">查看</el-link>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import AttachmentUpload from '@/components/AttachmentUpload.vue';
import { studentProjectOptionsApi, type ProjectOptionItem } from '@/api/process';
import { pageStudentFundUsageApi, submitStudentFundUsageApi, type FundUsageItem } from '@/api/fund';
import { labelFundUsageType } from '@/utils/labels';
import { resolveFileUrl } from '@/utils/file';

const submitLoading = ref(false);
const loading = ref(false);
const tableData = ref<FundUsageItem[]>([]);
const projectOptions = ref<ProjectOptionItem[]>([]);

const form = reactive({
  projectId: undefined as number | undefined,
  usageType: '',
  amount: 0.01,
  usageDate: '',
  description: '',
  voucherPath: ''
});

const loadProjectOptions = async () => {
  const { data } = await studentProjectOptionsApi();
  if (data.code === 200) {
    projectOptions.value = data.data || [];
  }
};

const loadData = async () => {
  try {
    loading.value = true;
    const { data } = await pageStudentFundUsageApi({ page: 1, size: 100 });
    if (data.code !== 200) {
      ElMessage.error(data.message || '加载失败');
      return;
    }
    tableData.value = data.data.list || [];
  } finally {
    loading.value = false;
  }
};

const submit = async () => {
  if (!form.projectId || !form.usageType || !form.usageDate) {
    ElMessage.error('请完整填写经费信息');
    return;
  }
  try {
    submitLoading.value = true;
    const { data } = await submitStudentFundUsageApi({
      projectId: form.projectId,
      usageType: form.usageType,
      amount: form.amount,
      usageDate: form.usageDate,
      description: form.description.trim() || undefined,
      voucherPath: form.voucherPath.trim() || undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '提交失败');
      return;
    }
    ElMessage.success('提交成功');
    form.amount = 0.01;
    form.description = '';
    form.voucherPath = '';
    await loadData();
  } catch (_error) {
    ElMessage.error('提交失败');
  } finally {
    submitLoading.value = false;
  }
};

onMounted(async () => {
  await loadProjectOptions();
  await loadData();
});
</script>

<style scoped lang="scss">
.mt-16 {
  margin-top: var(--ui-space-16);
}
</style>
