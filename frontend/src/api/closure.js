import http from '@/api/http';
export const submitClosureApi = (payload) => http.post('/api/student/closure', payload);
export const pageClosureApi = (params) => http.get('/api/student/closure/page', { params });
export const submitAchievementApi = (payload) => http.post('/api/student/achievement', payload);
export const pageAchievementApi = (params) => http.get('/api/student/achievement/page', { params });
