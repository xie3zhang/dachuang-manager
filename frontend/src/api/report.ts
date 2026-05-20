import http from '@/api/http';
import type { ApiResponse } from '@/api/auth';

export interface ReportDimensionItem {
  dimension: string;
  totalProjects: number;
  closedProjects: number;
  closureRate: string;
  awardCount: number;
  fundUsageAmount: number;
}

export interface ReportOverviewData {
  totalProjects: number;
  closedProjects: number;
  closureRate: string;
  awardCount: number;
  totalFundUsage: number;
  byCollege: ReportDimensionItem[];
  byYear: ReportDimensionItem[];
  byLevel: ReportDimensionItem[];
}

export interface ReportFilter {
  year?: number;
  collegeName?: string;
  levelCode?: string;
}

export const reportOverviewApi = (params: ReportFilter) =>
  http.get<ApiResponse<ReportOverviewData>>('/api/admin/report/overview', { params });

export const reportExportExcelApi = (params: ReportFilter) =>
  http.get<Blob>('/api/admin/report/export/excel', { params, responseType: 'blob' });
