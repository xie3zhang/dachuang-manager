import http from '@/api/http';
export const submitStudentFundUsageApi = (payload) => http.post('/api/student/fund-usage', payload);
export const pageStudentFundUsageApi = (params) => http.get('/api/student/fund-usage/page', { params });
export const pageAdminFundUsageApi = (params) => http.get('/api/admin/fund-usage/page', { params });
