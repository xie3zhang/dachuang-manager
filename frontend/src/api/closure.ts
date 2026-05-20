import http from '@/api/http';
import type { ApiResponse } from '@/api/auth';

export interface ClosureSubmitPayload {
  projectId: number;
  summary: string;
}

export interface AchievementSubmitPayload {
  projectId: number;
  achievementType: string;
  title: string;
  description?: string;
  filePath?: string;
}

export interface ClosureItem {
  id: number;
  projectId: number;
  projectNo: string;
  projectName: string;
  summary: string;
  finalScore?: number;
  reviewStatus: string;
  createdAt: string;
}

export interface AchievementItem {
  id: number;
  projectId: number;
  projectNo: string;
  projectName: string;
  achievementType: string;
  title: string;
  description?: string;
  filePath?: string;
  createdAt: string;
}

interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
}

export const submitClosureApi = (payload: ClosureSubmitPayload) =>
  http.post<ApiResponse<ClosureItem>>('/api/student/closure', payload);

export const pageClosureApi = (params: { page: number; size: number; projectId?: number }) =>
  http.get<ApiResponse<PageResult<ClosureItem>>>('/api/student/closure/page', { params });

export const submitAchievementApi = (payload: AchievementSubmitPayload) =>
  http.post<ApiResponse<AchievementItem>>('/api/student/achievement', payload);

export const pageAchievementApi = (params: {
  page: number;
  size: number;
  projectId?: number;
  achievementType?: string;
}) => http.get<ApiResponse<PageResult<AchievementItem>>>('/api/student/achievement/page', { params });

