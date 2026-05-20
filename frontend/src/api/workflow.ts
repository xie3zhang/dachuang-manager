import http from '@/api/http';
import type { ApiResponse } from '@/api/auth';

export interface WorkflowConfigItem {
  id: number;
  nodeCode: string;
  nodeName: string;
  startTime: string;
  endTime: string;
  enabled: 0 | 1;
  ruleJson?: string;
  createdAt: string;
  updatedAt: string;
}

export interface WorkflowConfigPayload {
  nodeCode: string;
  nodeName: string;
  startTime: string;
  endTime: string;
  enabled: 0 | 1;
  ruleJson?: string;
}

interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
}

export const pageWorkflowConfigApi = (params: {
  page: number;
  size: number;
  nodeCode?: string;
  nodeName?: string;
  enabled?: number;
}) => http.get<ApiResponse<PageResult<WorkflowConfigItem>>>('/api/admin/workflow/page', { params });

export const createWorkflowConfigApi = (payload: WorkflowConfigPayload) =>
  http.post<ApiResponse<WorkflowConfigItem>>('/api/admin/workflow', payload);

export const updateWorkflowConfigApi = (id: number, payload: WorkflowConfigPayload) =>
  http.put<ApiResponse<WorkflowConfigItem>>(`/api/admin/workflow/${id}`, payload);

export const deleteWorkflowConfigApi = (id: number) =>
  http.delete<ApiResponse<null>>(`/api/admin/workflow/${id}`);
