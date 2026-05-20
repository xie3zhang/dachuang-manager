import http from '@/api/http';
import type { ApiResponse } from '@/api/auth';

export interface DashboardCountItem {
  name: string;
  value: number;
}

export interface AdminDashboardOverviewData {
  totalProjects: number;
  pendingTeacherReviews: number;
  totalUsers: number;
  unreadMessages: number;
  totalFundUsage: number;
  closureRate: string;
  statusDistribution: DashboardCountItem[];
}

export const adminDashboardOverviewApi = () =>
  http.get<ApiResponse<AdminDashboardOverviewData>>('/api/admin/dashboard/overview');
