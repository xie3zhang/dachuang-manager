import http from '@/api/http';
export const reportOverviewApi = (params) => http.get('/api/admin/report/overview', { params });
export const reportExportExcelApi = (params) => http.get('/api/admin/report/export/excel', { params, responseType: 'blob' });
