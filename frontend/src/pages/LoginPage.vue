<template>
  <div class="login-page" :style="{ backgroundImage: `url(${loginBg})` }">
    <el-card class="login-card">
      <h1>大学生创新创业项目管理系统</h1>
      <p class="text-secondary">请输入账号密码登录系统</p>

      <el-form ref="formRef" :model="form" :rules="rules" label-position="top" @keyup.enter="submit">
        <el-form-item label="账号" prop="username">
          <el-input v-model="form.username" placeholder="账号" clearable />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="密码" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="submit-btn" :loading="submitting" @click="submit">登录</el-button>
        </el-form-item>
      </el-form>

      <div class="register-link">
        <el-link type="primary" @click="goRegister">还没有账号？去注册</el-link>
      </div>

      <!-- <div class="tips">
        <span>测试账号：</span>
        <span>student1 / teacher1 / admin1</span>
      </div> -->
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import { useRoute, useRouter } from 'vue-router';
import loginBg from '@/img/login/bg-login.png';
import { loginApi } from '@/api/auth';
import { useUserStore } from '@/store/user';

const router = useRouter();
const route = useRoute();
const userStore = useUserStore();
const formRef = ref<FormInstance>();
const submitting = ref(false);

const form = reactive({
  username: '',
  password: ''
});

const rules: FormRules<typeof form> = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }]
};

const submit = async () => {
  if (!formRef.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  try {
    submitting.value = true;
    const { data } = await loginApi(form);
    if (data.code !== 200 || !data.data) {
      ElMessage.error(data.message || '登录失败');
      return;
    }

    userStore.setAuth({
      token: data.data.token,
      tokenType: data.data.tokenType,
      user: data.data.user
    });
    ElMessage.success('登录成功');

    const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '';
    if (redirect && redirect !== '/login') {
      await router.push(redirect);
    } else {
      await router.push(userStore.homePath);
    }
  } catch (_error) {
    ElMessage.error('登录失败，请检查账号或密码');
  } finally {
    submitting.value = false;
  }
};

const goRegister = () => {
  void router.push('/register');
};
</script>

<style scoped lang="scss">
.login-page {
  min-height: 100vh;
  background-size: cover;
  background-position: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.login-card {
  width: 460px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: var(--ui-radius-lg);
  box-shadow: var(--ui-shadow-hover);
  padding: var(--ui-space-24);

  h1 {
    font-size: var(--ui-font-size-h1);
    margin-bottom: var(--ui-space-12);
    color: var(--ui-text-primary);
  }
}

.submit-btn {
  width: 100%;
}

.tips {
  margin-top: var(--ui-space-8);
  color: var(--ui-text-tertiary);
  font-size: var(--ui-font-size-sm);
  display: flex;
  gap: var(--ui-space-8);
}

.register-link {
  display: flex;
  justify-content: flex-end;
}
</style>
