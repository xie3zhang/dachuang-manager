import http from '@/api/http';
export const searchProjectApi = (params) => http.get('/api/admin/setting/project-search', { params });
export const syncProjectIndexApi = () => http.post('/api/admin/setting/project-index/sync');
export const pageOperationLogApi = (params) => http.get('/api/admin/setting/operation-log/page', { params });
