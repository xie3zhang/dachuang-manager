import http from '@/api/http';
export const uploadAttachmentApi = (file, module) => {
    const formData = new FormData();
    formData.append('file', file);
    if (module) {
        formData.append('module', module);
    }
    return http.post('/api/file/upload', formData, {
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    });
};
