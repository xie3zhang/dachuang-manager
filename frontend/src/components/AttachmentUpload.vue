<template>
  <div class="attachment-upload">
    <el-upload
      class="uploader"
      :show-file-list="false"
      :accept="accept"
      :before-upload="beforeUpload"
      :http-request="handleUpload"
    >
      <el-button type="primary" plain :loading="uploading">上传附件</el-button>
    </el-upload>
    <el-button v-if="modelValue" link type="danger" @click="clearFile">清空</el-button>
    <el-text class="file-path">{{ modelValue || '未上传附件' }}</el-text>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import type { UploadRequestOptions } from 'element-plus';
import { uploadAttachmentApi } from '@/api/upload';

const props = withDefaults(
  defineProps<{
    modelValue?: string;
    module?: string;
    accept?: string;
    maxSizeMB?: number;
  }>(),
  {
    modelValue: '',
    module: 'common',
    accept: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt,.png,.jpg,.jpeg',
    maxSizeMB: 50
  }
);

const emit = defineEmits<{
  (e: 'update:modelValue', value: string): void;
}>();

const uploading = ref(false);

const beforeUpload = (file: File) => {
  const maxSize = props.maxSizeMB * 1024 * 1024;
  if (file.size > maxSize) {
    ElMessage.error(`文件大小不能超过 ${props.maxSizeMB}MB`);
    return false;
  }
  return true;
};

const handleUpload = async (options: UploadRequestOptions) => {
  try {
    uploading.value = true;
    const { data } = await uploadAttachmentApi(options.file as File, props.module);
    if (data.code !== 200 || !data.data) {
      ElMessage.error(data.message || '上传失败');
      options.onError(new Error(data.message || '上传失败') as any);
      return;
    }
    emit('update:modelValue', data.data.path);
    ElMessage.success('附件上传成功');
    options.onSuccess(data.data);
  } catch (_error) {
    ElMessage.error('附件上传失败');
    options.onError(new Error('upload error') as any);
  } finally {
    uploading.value = false;
  }
};

const clearFile = () => {
  emit('update:modelValue', '');
};
</script>

<style scoped lang="scss">
.attachment-upload {
  display: flex;
  align-items: center;
  gap: var(--ui-space-12);
  flex-wrap: wrap;
}

.file-path {
  color: var(--ui-text-tertiary);
  word-break: break-all;
}
</style>
