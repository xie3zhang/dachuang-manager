import http from '@/api/http';
export const adminDashboardOverviewApi = () => http.get('/api/admin/dashboard/overview');
