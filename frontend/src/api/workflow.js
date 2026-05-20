import http from '@/api/http';
export const pageWorkflowConfigApi = (params) => http.get('/api/admin/workflow/page', { params });
export const createWorkflowConfigApi = (payload) => http.post('/api/admin/workflow', payload);
export const updateWorkflowConfigApi = (id, payload) => http.put(`/api/admin/workflow/${id}`, payload);
export const deleteWorkflowConfigApi = (id) => http.delete(`/api/admin/workflow/${id}`);
