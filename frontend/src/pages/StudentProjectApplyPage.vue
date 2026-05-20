<template>
  <div class="student-project-apply-page">
    <el-card>
      <template #header>
        <div class="header-row">
          <span class="module-title">{{ isEdit ? '编辑项目申报' : '新建项目申报' }}</span>
          <el-button @click="goList">返回列表</el-button>
        </div>
      </template>

      <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="项目名称" prop="projectName">
              <el-input v-model="form.projectName" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="项目级别" prop="levelCode">
              <el-select v-model="form.levelCode" placeholder="请选择">
                <el-option label="校级" value="SCHOOL" />
                <el-option label="省级" value="PROVINCE" />
                <el-option label="国家级" value="NATIONAL" />
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="学科方向" prop="disciplineCode">
              <el-input v-model="form.disciplineCode" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="学院" prop="collegeName">
              <el-input v-model="form.collegeName" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="开始日期" prop="startDate">
              <el-date-picker v-model="form.startDate" type="date" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="结束日期" prop="endDate">
              <el-date-picker v-model="form.endDate" type="date" value-format="YYYY-MM-DD" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="16">
          <el-col :span="12">
            <el-form-item label="预算(元)" prop="budget">
              <el-input-number v-model="form.budget" :min="0" :precision="2" :step="1000" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="附件路径">
              <AttachmentUpload v-model="form.filePath" module="project-apply" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-form-item label="申报内容">
          <el-input v-model="form.applyContent" type="textarea" :rows="4" />
        </el-form-item>
        <el-form-item label="创新点">
          <el-input v-model="form.innovationPoint" type="textarea" :rows="3" />
        </el-form-item>
        <el-form-item label="预期成果">
          <el-input v-model="form.expectedResult" type="textarea" :rows="3" />
        </el-form-item>

        <el-form-item>
          <el-button @click="goList">取消</el-button>
          <el-button type="primary" :loading="submitting" @click="submit">提交申报</el-button>
        </el-form-item>
      </el-form>
    </el-card>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import { createProjectApplyApi, studentProjectDetailApi, updateProjectApplyApi, type ProjectApplyPayload } from '@/api/project';
import AttachmentUpload from '@/components/AttachmentUpload.vue';

const route = useRoute();
const router = useRouter();
const formRef = ref<FormInstance>();
const submitting = ref(false);
const loading = ref(false);

const editId = computed(() => {
  const id = Number(route.query.id);
  return Number.isFinite(id) && id > 0 ? id : 0;
});
const isEdit = computed(() => editId.value > 0);

const form = reactive<ProjectApplyPayload>({
  projectName: '',
  levelCode: '',
  disciplineCode: '',
  collegeName: '',
  startDate: '',
  endDate: '',
  budget: 0,
  applyContent: '',
  innovationPoint: '',
  expectedResult: '',
  filePath: ''
});

const rules: FormRules<ProjectApplyPayload> = {
  projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
  levelCode: [{ required: true, message: '请选择项目级别', trigger: 'change' }],
  disciplineCode: [{ required: true, message: '请输入学科方向', trigger: 'blur' }],
  collegeName: [{ required: true, message: '请输入学院', trigger: 'blur' }],
  startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
  endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
  budget: [{ required: true, message: '请输入预算', trigger: 'change' }]
};

const goList = () => {
  void router.push('/student/project/list');
};

const loadDetail = async () => {
  if (!isEdit.value) return;
  try {
    loading.value = true;
    const { data } = await studentProjectDetailApi(editId.value);
    if (data.code !== 200 || !data.data) {
      ElMessage.error(data.message || '加载详情失败');
      return;
    }
    const detail = data.data;
    form.projectName = detail.project.projectName || '';
    form.levelCode = detail.project.levelCode || '';
    form.disciplineCode = detail.project.disciplineCode || '';
    form.collegeName = detail.project.collegeName || '';
    form.startDate = detail.project.startDate || '';
    form.endDate = detail.project.endDate || '';
    form.budget = Number(detail.project.budget || 0);
    form.applyContent = detail.applyContent || '';
    form.innovationPoint = detail.innovationPoint || '';
    form.expectedResult = detail.expectedResult || '';
    form.filePath = detail.filePath || '';
  } catch (_error) {
    ElMessage.error('加载详情失败');
  } finally {
    loading.value = false;
  }
};

const submit = async () => {
  if (!formRef.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid) return;
  if (form.endDate < form.startDate) {
    ElMessage.error('结束日期不能早于开始日期');
    return;
  }
  try {
    submitting.value = true;
    const resp = isEdit.value
      ? await updateProjectApplyApi(editId.value, form)
      : await createProjectApplyApi(form);
    if (resp.data.code !== 200) {
      ElMessage.error(resp.data.message || '提交失败');
      return;
    }
    ElMessage.success('提交成功');
    goList();
  } catch (_error) {
    ElMessage.error('提交失败');
  } finally {
    submitting.value = false;
  }
};

onMounted(() => {
  void loadDetail();
});
</script>

<style scoped lang="scss">
.header-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
}
</style>
