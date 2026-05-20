import http from '@/api/http';
export const pageAdminUsersApi = (params) => {
    return http.get('/api/admin/user/page', { params });
};
export const createAdminUserApi = (payload) => {
    return http.post('/api/admin/user', payload);
};
export const updateAdminUserApi = (id, payload) => {
    return http.put(`/api/admin/user/${id}`, payload);
};
export const deleteAdminUserApi = (id) => {
    return http.delete(`/api/admin/user/${id}`);
};
export const assignAdminUserRoleApi = (id, roleCode) => {
    return http.put(`/api/admin/user/${id}/role`, { roleCode });
};
