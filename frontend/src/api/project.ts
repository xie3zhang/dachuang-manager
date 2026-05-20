import http from '@/api/http';
import type { ApiResponse } from '@/api/auth';
import type { RoleCode } from '@/store/user';

export type ProjectStatusCode = 'SUBMITTED' | 'UNDER_REVIEW' | 'APPROVED' | 'CLOSED' | 'TERMINATED';

export interface ProjectApplyPayload {
  projectName: string;
  levelCode: string;
  disciplineCode: string;
  collegeName: string;
  startDate: string;
  endDate: string;
  budget: number;
  applyContent?: string;
  innovationPoint?: string;
  expectedResult?: string;
  filePath?: string;
}

export interface ProjectListItem {
  id: number;
  projectNo: string;
  projectName: string;
  levelCode: string;
  disciplineCode: string;
  collegeName: string;
  startDate: string;
  endDate: string;
  budget: number;
  statusCode: ProjectStatusCode;
  leaderUsername: string;
  leaderUserId: number;
  expertUserId?: number;
  expertUsername?: string;
  createdAt: string;
  updatedAt: string;
}

export interface ProjectStatusLog {
  id: number;
  fromStatus?: ProjectStatusCode;
  toStatus: ProjectStatusCode;
  operatorUserId?: number;
  operatorUsername?: string;
  remark?: string;
  createdAt: string;
}

export interface ProjectDetail {
  project: ProjectListItem;
  applyContent?: string;
  innovationPoint?: string;
  expectedResult?: string;
  filePath?: string;
  statusLogs: ProjectStatusLog[];
}

export interface ProjectPageResult {
  list: ProjectListItem[];
  total: number;
  page: number;
  size: number;
}

export interface ProjectPageQuery {
  page: number;
  size: number;
  keyword?: string;
  statusCode?: ProjectStatusCode | '';
}

export interface ProjectStatusUpdatePayload {
  statusCode: ProjectStatusCode;
  remark?: string;
}

export interface ProjectAssignExpertPayload {
  expertUserId: number;
}

export interface TeacherOption {
  id: number;
  username: string;
  realName?: string;
  role: RoleCode;
}

export const createProjectApplyApi = (payload: ProjectApplyPayload) =>
  http.post<ApiResponse<ProjectListItem>>('/api/student/project/apply', payload);

export const updateProjectApplyApi = (projectId: number, payload: ProjectApplyPayload) =>
  http.put<ApiResponse<ProjectListItem>>(`/api/student/project/${projectId}`, payload);

export const studentProjectDetailApi = (projectId: number) =>
  http.get<ApiResponse<ProjectDetail>>(`/api/student/project/${projectId}`);

export const studentProjectPageApi = (params: ProjectPageQuery) =>
  http.get<ApiResponse<ProjectPageResult>>('/api/student/project/page', { params });

export const adminProjectPageApi = (params: ProjectPageQuery) =>
  http.get<ApiResponse<ProjectPageResult>>('/api/admin/project/page', { params });

export const adminProjectDetailApi = (projectId: number) =>
  http.get<ApiResponse<ProjectDetail>>(`/api/admin/project/${projectId}`);

export const adminProjectStatusApi = (projectId: number, payload: ProjectStatusUpdatePayload) =>
  http.put<ApiResponse<ProjectListItem>>(`/api/admin/project/${projectId}/status`, payload);

export const adminProjectAssignExpertApi = (projectId: number, payload: ProjectAssignExpertPayload) =>
  http.put<ApiResponse<ProjectListItem>>(`/api/admin/project/${projectId}/assign-expert`, payload);

export const studentProjectExportWordApi = (projectId: number) =>
  http.get<Blob>(`/api/student/project/${projectId}/export-word`, { responseType: 'blob' });

export const adminProjectExportWordApi = (projectId: number) =>
  http.get<Blob>(`/api/admin/project/${projectId}/export-word`, { responseType: 'blob' });
