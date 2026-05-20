import http from '@/api/http';
import type { ApiResponse } from '@/api/auth';
import type { RoleCode } from '@/store/user';

export interface AdminUserItem {
  id: number;
  username: string;
  realName: string;
  email: string;
  phone: string;
  roleCode: RoleCode;
  status: 0 | 1;
  createdAt: string;
  updatedAt: string;
}

export interface AdminUserPageData {
  list: AdminUserItem[];
  total: number;
  page: number;
  size: number;
}

export interface AdminUserPageQuery {
  page: number;
  size: number;
  keyword?: string;
  status?: number;
  roleCode?: RoleCode | '';
}

export interface AdminUserCreatePayload {
  username: string;
  password: string;
  realName?: string;
  email?: string;
  phone?: string;
  roleCode: RoleCode;
  status: 0 | 1;
}

export interface AdminUserUpdatePayload {
  password?: string;
  realName?: string;
  email?: string;
  phone?: string;
  roleCode?: RoleCode;
  status?: 0 | 1;
}

export const pageAdminUsersApi = (params: AdminUserPageQuery) => {
  return http.get<ApiResponse<AdminUserPageData>>('/api/admin/user/page', { params });
};

export const createAdminUserApi = (payload: AdminUserCreatePayload) => {
  return http.post<ApiResponse<AdminUserItem>>('/api/admin/user', payload);
};

export const updateAdminUserApi = (id: number, payload: AdminUserUpdatePayload) => {
  return http.put<ApiResponse<AdminUserItem>>(`/api/admin/user/${id}`, payload);
};

export const deleteAdminUserApi = (id: number) => {
  return http.delete<ApiResponse<null>>(`/api/admin/user/${id}`);
};

export const assignAdminUserRoleApi = (id: number, roleCode: RoleCode) => {
  return http.put<ApiResponse<AdminUserItem>>(`/api/admin/user/${id}/role`, { roleCode });
};

