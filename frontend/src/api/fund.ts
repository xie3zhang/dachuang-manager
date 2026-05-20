import http from '@/api/http';
import type { ApiResponse } from '@/api/auth';

export interface FundUsageSubmitPayload {
  projectId: number;
  usageType: string;
  amount: number;
  usageDate: string;
  description?: string;
  voucherPath?: string;
}

export interface FundUsageItem {
  id: number;
  projectId: number;
  projectNo: string;
  projectName: string;
  usageType: string;
  amount: number;
  usageDate: string;
  description?: string;
  voucherPath?: string;
  createdAt: string;
}

interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
}

export const submitStudentFundUsageApi = (payload: FundUsageSubmitPayload) =>
  http.post<ApiResponse<FundUsageItem>>('/api/student/fund-usage', payload);

export const pageStudentFundUsageApi = (params: {
  page: number;
  size: number;
  projectId?: number;
  usageType?: string;
}) => http.get<ApiResponse<PageResult<FundUsageItem>>>('/api/student/fund-usage/page', { params });

export const pageAdminFundUsageApi = (params: {
  page: number;
  size: number;
  projectId?: number;
  keyword?: string;
}) => http.get<ApiResponse<PageResult<FundUsageItem>>>('/api/admin/fund-usage/page', { params });
