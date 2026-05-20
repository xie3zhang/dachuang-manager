import http from '@/api/http';
export const loginApi = (payload) => {
    return http.post('/api/auth/login', payload);
};
export const meApi = () => {
    return http.get('/api/auth/me');
};
export const registerApi = (payload) => {
    return http.post('/api/auth/register', payload);
};
export const logoutApi = () => {
    return http.post('/api/auth/logout');
};
