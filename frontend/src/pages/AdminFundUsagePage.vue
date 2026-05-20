<template>
  <div class="admin-fund-usage-page">
    <el-card>
      <template #header><span class="module-title">经费使用总览</span></template>
      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="关键词">
          <el-input v-model="query.keyword" placeholder="项目名称/编号/学院" clearable @keyup.enter="onSearch" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">查询</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="tableData">
        <template #empty>
          <el-empty :image="emptyImage" description="暂无经费数据" />
        </template>
        <el-table-column prop="projectNo" label="项目编号" min-width="130" />
        <el-table-column prop="projectName" label="项目名称" min-width="170" />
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
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import { pageAdminFundUsageApi, type FundUsageItem } from '@/api/fund';
import { labelFundUsageType } from '@/utils/labels';
import { resolveFileUrl } from '@/utils/file';

const loading = ref(false);
const total = ref(0);
const tableData = ref<FundUsageItem[]>([]);

const query = reactive({
  page: 1,
  size: 10,
  keyword: ''
});

const loadData = async () => {
  try {
    loading.value = true;
    const { data } = await pageAdminFundUsageApi({
      page: query.page,
      size: query.size,
      keyword: query.keyword.trim() || undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '加载失败');
      return;
    }
    tableData.value = data.data.list || [];
    total.value = data.data.total || 0;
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
  await loadData();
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
</style>
