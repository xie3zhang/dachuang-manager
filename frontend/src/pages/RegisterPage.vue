<template>
  <div class="login-page" :style="{ backgroundImage: `url(${loginBg})` }">
    <el-card class="login-card">
      <h1>学生注册</h1>
      <p class="text-secondary">创建账号后即可登录项目系统</p>

      <el-form ref="formRef" :model="form" :rules="rules" label-position="top">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="form.username" placeholder="4-30位" clearable />
        </el-form-item>
        <el-form-item label="姓名" prop="realName">
          <el-input v-model="form.realName" placeholder="请输入真实姓名" clearable />
        </el-form-item>
        <el-form-item label="密码" prop="password">
          <el-input v-model="form.password" type="password" show-password placeholder="6-30位" clearable />
        </el-form-item>
        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input v-model="form.confirmPassword" type="password" show-password placeholder="再次输入密码" clearable />
        </el-form-item>
        <el-form-item label="邮箱">
          <el-input v-model="form.email" placeholder="可选" clearable />
        </el-form-item>
        <el-form-item label="手机号">
          <el-input v-model="form.phone" placeholder="可选" clearable />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" class="submit-btn" :loading="submitting" @click="submit">立即注册</el-button>
        </el-form-item>
      </el-form>
      <div class="register-link">
        <el-link type="primary" @click="goLogin">已有账号，去登录</el-link>
      </div>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import { useRouter } from 'vue-router';
import loginBg from '@/img/login/bg-login.png';
import { registerApi } from '@/api/auth';

const router = useRouter();
const formRef = ref<FormInstance>();
const submitting = ref(false);

const form = reactive({
  username: '',
  realName: '',
  password: '',
  confirmPassword: '',
  email: '',
  phone: ''
});

const validateConfirm = (_rule: unknown, value: string, callback: (error?: Error) => void) => {
  if (!value) {
    callback(new Error('请确认密码'));
    return;
  }
  if (value !== form.password) {
    callback(new Error('两次输入的密码不一致'));
    return;
  }
  callback();
};

const rules: FormRules<typeof form> = {
  username: [
    { required: true, message: '请输入用户名', trigger: 'blur' },
    { min: 4, max: 30, message: '用户名长度需在4-30位', trigger: 'blur' }
  ],
  realName: [{ required: true, message: '请输入姓名', trigger: 'blur' }],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, max: 30, message: '密码长度需在6-30位', trigger: 'blur' }
  ],
  confirmPassword: [{ validator: validateConfirm, trigger: 'blur' }]
};

const submit = async () => {
  if (!formRef.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;

  try {
    submitting.value = true;
    const { data } = await registerApi({
      username: form.username.trim(),
      password: form.password,
      realName: form.realName.trim(),
      email: form.email.trim() || undefined,
      phone: form.phone.trim() || undefined
    });
    if (data.code !== 200) {
      ElMessage.error(data.message || '注册失败');
      return;
    }
    ElMessage.success('注册成功，请登录');
    await router.push('/login');
  } catch (_error) {
    ElMessage.error('注册失败');
  } finally {
    submitting.value = false;
  }
};

const goLogin = () => {
  void router.push('/login');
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
  width: 480px;
  background: rgba(255, 255, 255, 0.95);
  border-radius: var(--ui-radius-lg);
  box-shadow: var(--ui-shadow-hover);
  padding: var(--ui-space-24);

  h1 {
    font-size: var(--ui-font-size-h1);
    margin-bottom: var(--ui-space-8);
    color: var(--ui-text-primary);
  }
}

.submit-btn {
  width: 100%;
}

.register-link {
  display: flex;
  justify-content: flex-end;
}
</style>
