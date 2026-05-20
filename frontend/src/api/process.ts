import http from '@/api/http';
import type { ApiResponse } from '@/api/auth';

export type ReviewStatus = 'PENDING' | 'APPROVED' | 'REJECTED';
export type ReviewType = 'PROGRESS' | 'CHANGE' | 'TASK_BOOK' | 'CLOSURE';
export type ReviewResult = 'APPROVED' | 'REJECTED';

export interface ProjectOptionItem {
  id: number;
  projectNo: string;
  projectName: string;
}

export interface StudentProgressPayload {
  projectId: number;
  reportTitle: string;
  reportContent: string;
  progressPercent: number;
  filePath?: string;
}

export interface StudentChangePayload {
  projectId: number;
  changeType: string;
  changeReason: string;
  beforeJson?: string;
  afterJson?: string;
}

export interface StudentTaskBookPayload {
  projectId: number;
  taskTitle: string;
  taskContent: string;
  filePath?: string;
}

export interface StudentProgressItem {
  id: number;
  projectId: number;
  projectNo: string;
  projectName: string;
  periodNo: number;
  reportTitle: string;
  reportContent: string;
  progressPercent: number;
  reviewStatus: ReviewStatus;
  reviewComment?: string;
  createdAt: string;
}

export interface StudentChangeItem {
  id: number;
  projectId: number;
  projectNo: string;
  projectName: string;
  changeType: string;
  changeReason: string;
  reviewStatus: ReviewStatus;
  reviewComment?: string;
  createdAt: string;
}

export interface StudentTaskBookItem {
  id: number;
  projectId: number;
  projectNo: string;
  projectName: string;
  taskTitle: string;
  taskContent: string;
  filePath?: string;
  reviewStatus: ReviewStatus;
  reviewComment?: string;
  createdAt: string;
}

export interface TeacherReviewTaskItem {
  reviewType: ReviewType;
  targetId: number;
  projectId: number;
  projectNo: string;
  projectName: string;
  submitterUsername: string;
  summary: string;
  reviewStatus: ReviewStatus;
  submittedAt: string;
}

export interface TeacherReviewDetailItem {
  reviewType: ReviewType;
  targetId: number;
  projectId: number;
  projectNo: string;
  projectName: string;
  leaderUsername: string;
  reviewStatus: ReviewStatus;
  reviewComment?: string;
  submittedAt: string;
  reportTitle?: string;
  reportContent?: string;
  progressPercent?: number;
  filePath?: string;
  changeType?: string;
  changeReason?: string;
  beforeJson?: string;
  afterJson?: string;
  taskTitle?: string;
  taskContent?: string;
  closureSummary?: string;
  finalScore?: number;
}

export interface TeacherReviewPayload {
  reviewType: ReviewType;
  targetId: number;
  reviewResult: ReviewResult;
  reviewComment?: string;
  finalScore?: number;
}

export interface GuidanceLogPayload {
  projectId: number;
  content: string;
  guidanceDate: string;
}

export interface GuidanceLogItem {
  id: number;
  projectId: number;
  projectNo: string;
  projectName: string;
  content: string;
  guidanceDate: string;
  createdAt: string;
}

export interface MessageItem {
  id: number;
  senderId?: number;
  senderUsername?: string;
  receiverId: number;
  msgType: string;
  projectId?: number;
  content: string;
  readFlag: 0 | 1;
  createdAt: string;
}

interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
}

export const studentProjectOptionsApi = () =>
  http.get<ApiResponse<ProjectOptionItem[]>>('/api/student/project/options');

export const teacherProjectOptionsApi = () =>
  http.get<ApiResponse<ProjectOptionItem[]>>('/api/teacher/project/options');

export const submitStudentProgressApi = (payload: StudentProgressPayload) =>
  http.post<ApiResponse<StudentProgressItem>>('/api/student/progress', payload);

export const pageStudentProgressApi = (params: {
  page: number;
  size: number;
  projectId?: number;
  reviewStatus?: string;
}) => http.get<ApiResponse<PageResult<StudentProgressItem>>>('/api/student/progress/page', { params });

export const submitStudentChangeApi = (payload: StudentChangePayload) =>
  http.post<ApiResponse<StudentChangeItem>>('/api/student/change', payload);

export const pageStudentChangeApi = (params: {
  page: number;
  size: number;
  projectId?: number;
  reviewStatus?: string;
}) => http.get<ApiResponse<PageResult<StudentChangeItem>>>('/api/student/change/page', { params });

export const submitStudentTaskBookApi = (payload: StudentTaskBookPayload) =>
  http.post<ApiResponse<StudentTaskBookItem>>('/api/student/task-book', payload);

export const pageStudentTaskBookApi = (params: {
  page: number;
  size: number;
  projectId?: number;
  reviewStatus?: string;
}) => http.get<ApiResponse<PageResult<StudentTaskBookItem>>>('/api/student/task-book/page', { params });

export const pageTeacherReviewApi = (params: {
  page: number;
  size: number;
  reviewStatus?: string;
}) => http.get<ApiResponse<PageResult<TeacherReviewTaskItem>>>('/api/teacher/review/page', { params });

export const teacherReviewDetailApi = (params: { reviewType: ReviewType; targetId: number }) =>
  http.get<ApiResponse<TeacherReviewDetailItem>>('/api/teacher/review/detail', { params });

export const submitTeacherReviewApi = (payload: TeacherReviewPayload) =>
  http.post<ApiResponse<null>>('/api/teacher/review', payload);

export const submitGuidanceLogApi = (payload: GuidanceLogPayload) =>
  http.post<ApiResponse<GuidanceLogItem>>('/api/teacher/guidance-log', payload);

export const pageGuidanceLogApi = (params: {
  page: number;
  size: number;
  projectId?: number;
}) => http.get<ApiResponse<PageResult<GuidanceLogItem>>>('/api/teacher/guidance-log/page', { params });

export const pageMessageApi = (params: {
  page: number;
  size: number;
  readFlag?: number;
}) => http.get<ApiResponse<PageResult<MessageItem>>>('/api/message/page', { params });

export const readMessageApi = (id: number) =>
  http.put<ApiResponse<null>>(`/api/message/${id}/read`);
