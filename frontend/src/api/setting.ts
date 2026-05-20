import http from '@/api/http';
import type { ApiResponse } from '@/api/auth';

export interface ProjectSearchItem {
  id: number;
  projectNo: string;
  projectName: string;
  collegeName: string;
  levelCode: string;
  statusCode: string;
  leaderUserId: number;
  leaderUsername: string;
  keywordHighlight?: string;
  createdAt: string;
}

export interface OperationLogItem {
  id: number;
  userId?: number;
  username?: string;
  moduleName: string;
  operationType: string;
  requestPath?: string;
  requestParam?: string;
  resultCode?: number;
  createdAt: string;
}

interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
  engine?: string;
}

export const searchProjectApi = (params: {
  page: number;
  size: number;
  projectName?: string;
  leaderUsername?: string;
  collegeName?: string;
  keyword?: string;
}) => http.get<ApiResponse<PageResult<ProjectSearchItem>>>('/api/admin/setting/project-search', { params });

export const syncProjectIndexApi = () =>
  http.post<ApiResponse<{ index: string; total: number }>>('/api/admin/setting/project-index/sync');

export const pageOperationLogApi = (params: {
  page: number;
  size: number;
  moduleName?: string;
  operationType?: string;
  username?: string;
  keyword?: string;
  startTime?: string;
  endTime?: string;
}) => http.get<ApiResponse<PageResult<OperationLogItem>>>('/api/admin/setting/operation-log/page', { params });
