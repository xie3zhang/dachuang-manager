import http from '@/api/http';
import type { ApiResponse } from '@/api/auth';

export interface UploadFileData {
  fileName: string;
  size: number;
  path: string;
}

export const uploadAttachmentApi = (file: File, module?: string) => {
  const formData = new FormData();
  formData.append('file', file);
  if (module) {
    formData.append('module', module);
  }
  return http.post<ApiResponse<UploadFileData>>('/api/file/upload', formData, {
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
};
