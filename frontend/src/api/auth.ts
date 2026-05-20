import http from '@/api/http';
import type { RoleCode } from '@/store/user';

interface LoginRequest {
  username: string;
  password: string;
}

interface RegisterRequest {
  username: string;
  password: string;
  realName: string;
  email?: string;
  phone?: string;
}

interface ApiResponse<T> {
  code: number;
  message: string;
  data: T;
}

interface CurrentUserResponse {
  id: number;
  username: string;
  role: RoleCode;
}

interface LoginResponse {
  token: string;
  tokenType: string;
  user: CurrentUserResponse;
}

export const loginApi = (payload: LoginRequest) => {
  return http.post<ApiResponse<LoginResponse>>('/api/auth/login', payload);
};

export const meApi = () => {
  return http.get<ApiResponse<CurrentUserResponse>>('/api/auth/me');
};

export const registerApi = (payload: RegisterRequest) => {
  return http.post<ApiResponse<CurrentUserResponse>>('/api/auth/register', payload);
};

export const logoutApi = () => {
  return http.post<ApiResponse<{ loggedOut: boolean }>>('/api/auth/logout');
};

export type { LoginRequest, RegisterRequest, LoginResponse, ApiResponse, CurrentUserResponse };
