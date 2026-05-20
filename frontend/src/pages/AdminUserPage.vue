<template>
  <div class="admin-user-page">
    <el-card>
      <template #header>
        <div class="header-row">
          <span class="module-title">用户管理</span>
          <el-button type="primary" @click="openCreateDialog">新增用户</el-button>
        </div>
      </template>

      <el-form :inline="true" :model="query" class="search-form">
        <el-form-item label="关键词">
          <el-input
            v-model="query.keyword"
            placeholder="用户名/姓名/邮箱/手机号"
            clearable
            @keyup.enter="loadUsers"
          />
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="query.roleCode" placeholder="全部角色" clearable>
            <el-option label="学生" value="student" />
            <el-option label="教师" value="teacher" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态">
          <el-select v-model="query.status" placeholder="全部状态" clearable>
            <el-option label="启用" :value="1" />
            <el-option label="禁用" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="onSearch">查询</el-button>
          <el-button @click="onReset">重置</el-button>
        </el-form-item>
      </el-form>

      <el-table v-loading="loading" :data="tableData" class="table">
        <el-table-column prop="id" label="ID" width="80" />
        <el-table-column prop="username" label="用户名" min-width="130" />
        <el-table-column prop="realName" label="姓名" min-width="110" />
        <el-table-column prop="roleCode" label="角色" min-width="100">
          <template #default="{ row }">
            <el-tag :type="getRoleTagType(row.roleCode as RoleCode)">{{ getRoleLabel(row.roleCode as RoleCode) }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="180" />
        <el-table-column prop="phone" label="手机号" min-width="120" />
        <el-table-column label="状态" width="120">
          <template #default="{ row }">
            <el-switch
              :model-value="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="(value:number) => onToggleStatus(row, value)"
            />
          </template>
        </el-table-column>
        <el-table-column prop="createdAt" label="创建时间" min-width="170" />
        <el-table-column label="操作" width="250" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEditDialog(row)">编辑</el-button>
            <el-button link type="primary" @click="openRoleDialog(row)">分配角色</el-button>
            <el-button link type="danger" @click="onDelete(row)">删除</el-button>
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
          @size-change="loadUsers"
          @current-change="loadUsers"
        />
      </div>
    </el-card>

    <el-dialog v-model="userDialog.visible" :title="userDialog.mode === 'create' ? '新增用户' : '编辑用户'" width="640px">
      <el-form ref="userFormRef" :model="userDialog.form" :rules="userRules" label-width="110px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="userDialog.form.username" :disabled="userDialog.mode === 'edit'" />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="userDialog.form.password" type="password" show-password placeholder="编辑时留空则不修改" />
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="userDialog.form.realName" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="userDialog.form.email" />
        </el-form-item>
        <el-form-item label="手机号" prop="phone">
          <el-input v-model="userDialog.form.phone" />
        </el-form-item>
        <el-form-item label="角色" prop="roleCode">
          <el-select v-model="userDialog.form.roleCode">
            <el-option label="学生" value="student" />
            <el-option label="教师" value="teacher" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="userDialog.form.status">
            <el-radio :value="1">启用</el-radio>
            <el-radio :value="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="userDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitUser">确定</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="roleDialog.visible" title="分配角色" width="420px">
      <el-form label-width="110px">
        <el-form-item label="用户名">
          <span>{{ roleDialog.username }}</span>
        </el-form-item>
        <el-form-item label="角色">
          <el-select v-model="roleDialog.roleCode">
            <el-option label="学生" value="student" />
            <el-option label="教师" value="teacher" />
            <el-option label="管理员" value="admin" />
          </el-select>
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="roleDialog.visible = false">取消</el-button>
        <el-button type="primary" :loading="submitLoading" @click="submitRole">确定</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import {
  assignAdminUserRoleApi,
  createAdminUserApi,
  deleteAdminUserApi,
  pageAdminUsersApi,
  updateAdminUserApi,
  type AdminUserCreatePayload,
  type AdminUserItem,
  type AdminUserUpdatePayload
} from '@/api/admin-user';
import type { RoleCode } from '@/store/user';

const loading = ref(false);
const submitLoading = ref(false);
const total = ref(0);
const tableData = ref<AdminUserItem[]>([]);
const userFormRef = ref<FormInstance>();

const roleLabelMap: Record<RoleCode, string> = {
  student: '学生',
  teacher: '教师',
  admin: '管理员'
};

const roleTagType: Record<RoleCode, 'success' | 'warning' | 'danger'> = {
  student: 'success',
  teacher: 'warning',
  admin: 'danger'
};

const getRoleLabel = (roleCode: RoleCode) => roleLabelMap[roleCode];
const getRoleTagType = (roleCode: RoleCode) => roleTagType[roleCode];

const query = reactive({
  page: 1,
  size: 10,
  keyword: '',
  roleCode: '' as RoleCode | '',
  status: undefined as number | undefined
});

const userDialog = reactive({
  visible: false,
  mode: 'create' as 'create' | 'edit',
  editId: 0,
  form: {
    username: '',
    password: '',
    realName: '',
    email: '',
    phone: '',
    roleCode: 'student' as RoleCode,
    status: 1 as 0 | 1
  }
});

const roleDialog = reactive({
  visible: false,
  userId: 0,
  username: '',
  roleCode: 'student' as RoleCode
});

const userRules: FormRules = {
  username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
  password: [{ validator: validatePassword, trigger: 'blur' }],
  roleCode: [{ required: true, message: '请选择角色', trigger: 'change' }]
};

function validatePassword(_rule: unknown, value: string, callback: (error?: Error) => void) {
  if (userDialog.mode === 'create' && !value) {
    callback(new Error('请输入密码'));
    return;
  }
  if (value && value.length < 6) {
    callback(new Error('密码至少6位'));
    return;
  }
  callback();
}

const loadUsers = async () => {
  try {
    loading.value = true;
    const { data } = await pageAdminUsersApi({
      page: query.page,
      size: query.size,
      keyword: query.keyword || undefined,
      roleCode: query.roleCode || undefined,
      status: query.status
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '查询失败');
      return;
    }
    tableData.value = data.data.list || [];
    total.value = data.data.total || 0;
  } catch (_error) {
    ElMessage.error('查询失败');
  } finally {
    loading.value = false;
  }
};

const onSearch = async () => {
  query.page = 1;
  await loadUsers();
};

const onReset = async () => {
  query.keyword = '';
  query.roleCode = '';
  query.status = undefined;
  query.page = 1;
  query.size = 10;
  await loadUsers();
};

const resetUserForm = () => {
  userDialog.form.username = '';
  userDialog.form.password = '';
  userDialog.form.realName = '';
  userDialog.form.email = '';
  userDialog.form.phone = '';
  userDialog.form.roleCode = 'student';
  userDialog.form.status = 1;
};

const openCreateDialog = () => {
  userDialog.mode = 'create';
  userDialog.editId = 0;
  resetUserForm();
  userDialog.visible = true;
};

const openEditDialog = (row: AdminUserItem) => {
  userDialog.mode = 'edit';
  userDialog.editId = row.id;
  userDialog.form.username = row.username;
  userDialog.form.password = '';
  userDialog.form.realName = row.realName || '';
  userDialog.form.email = row.email || '';
  userDialog.form.phone = row.phone || '';
  userDialog.form.roleCode = row.roleCode;
  userDialog.form.status = row.status;
  userDialog.visible = true;
};

const submitUser = async () => {
  if (!userFormRef.value) return;
  const valid = await userFormRef.value.validate().catch(() => false);
  if (!valid) return;

  try {
    submitLoading.value = true;
    if (userDialog.mode === 'create') {
      const payload: AdminUserCreatePayload = {
        username: userDialog.form.username.trim(),
        password: userDialog.form.password,
        realName: userDialog.form.realName.trim() || undefined,
        email: userDialog.form.email.trim() || undefined,
        phone: userDialog.form.phone.trim() || undefined,
        roleCode: userDialog.form.roleCode,
        status: userDialog.form.status
      };
      const { data } = await createAdminUserApi(payload);
      if (data.code !== 200) {
        ElMessage.error(data.message || '新增失败');
        return;
      }
      ElMessage.success('新增成功');
    } else {
      const payload: AdminUserUpdatePayload = {
        password: userDialog.form.password || undefined,
        realName: userDialog.form.realName.trim(),
        email: userDialog.form.email.trim(),
        phone: userDialog.form.phone.trim(),
        roleCode: userDialog.form.roleCode,
        status: userDialog.form.status
      };
      const { data } = await updateAdminUserApi(userDialog.editId, payload);
      if (data.code !== 200) {
        ElMessage.error(data.message || '更新失败');
        return;
      }
      ElMessage.success('更新成功');
    }
    userDialog.visible = false;
    await loadUsers();
  } catch (_error) {
    ElMessage.error('提交失败');
  } finally {
    submitLoading.value = false;
  }
};

const onDelete = async (row: AdminUserItem) => {
  try {
    await ElMessageBox.confirm(`确定删除用户【${row.username}】吗？`, '删除确认', { type: 'warning' });
    const { data } = await deleteAdminUserApi(row.id);
    if (data.code !== 200) {
      ElMessage.error(data.message || '删除失败');
      return;
    }
    ElMessage.success('删除成功');
    await loadUsers();
  } catch (_error) {
    // cancelled
  }
};

const onToggleStatus = async (row: AdminUserItem, value: number) => {
  try {
    const { data } = await updateAdminUserApi(row.id, { status: value as 0 | 1 });
    if (data.code !== 200) {
      ElMessage.error(data.message || '状态更新失败');
      await loadUsers();
      return;
    }
    ElMessage.success(value === 1 ? '用户已启用' : '用户已禁用');
    row.status = value as 0 | 1;
  } catch (_error) {
    ElMessage.error('状态更新失败');
    await loadUsers();
  }
};

const openRoleDialog = (row: AdminUserItem) => {
  roleDialog.visible = true;
  roleDialog.userId = row.id;
  roleDialog.username = row.username;
  roleDialog.roleCode = row.roleCode;
};

const submitRole = async () => {
  try {
    submitLoading.value = true;
    const { data } = await assignAdminUserRoleApi(roleDialog.userId, roleDialog.roleCode);
    if (data.code !== 200) {
      ElMessage.error(data.message || '分配角色失败');
      return;
    }
    ElMessage.success('角色分配成功');
    roleDialog.visible = false;
    await loadUsers();
  } catch (_error) {
    ElMessage.error('分配角色失败');
  } finally {
    submitLoading.value = false;
  }
};

onMounted(() => {
  void loadUsers();
});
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

.table {
  margin-top: var(--ui-space-12);
}

.pager {
  margin-top: var(--ui-space-16);
  display: flex;
  justify-content: flex-end;
}
</style>
