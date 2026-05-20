import http from '@/api/http';
import type { ApiResponse } from '@/api/auth';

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

export interface ChatContactItem {
  userId: number;
  username: string;
  roleCode: 'student' | 'teacher' | 'admin';
}

export interface NoticeItem {
  id: number;
  title: string;
  content: string;
  targetRole: 'ALL' | 'student' | 'teacher' | 'admin';
  publisherId: number;
  publisherUsername: string;
  createdAt: string;
}

export interface ChatSendPayload {
  toUserId: number;
  content: string;
  projectId?: number;
}

export interface NoticePublishPayload {
  title: string;
  content: string;
  targetRole?: 'ALL' | 'student' | 'teacher' | 'admin';
}

interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
}

export const pageMessageApi = (params: { page: number; size: number; readFlag?: number }) =>
  http.get<ApiResponse<PageResult<MessageItem>>>('/api/message/page', { params });

export const readMessageApi = (id: number) => http.put<ApiResponse<null>>(`/api/message/${id}/read`);

export const unreadMessageCountApi = () =>
  http.get<ApiResponse<{ count: number }>>('/api/message/unread/count');

export const chatContactsApi = () =>
  http.get<ApiResponse<ChatContactItem[]>>('/api/message/chat/contacts');

export const chatHistoryApi = (params: { peerUserId: number; page: number; size: number }) =>
  http.get<ApiResponse<PageResult<MessageItem>>>('/api/message/chat/history', { params });

export const sendChatApi = (payload: ChatSendPayload) =>
  http.post<ApiResponse<MessageItem>>('/api/message/chat/send', payload);

export const adminPublishNoticeApi = (payload: NoticePublishPayload) =>
  http.post<ApiResponse<NoticeItem>>('/api/admin/notice', payload);

export const adminPageNoticeApi = (params: { page: number; size: number; targetRole?: string }) =>
  http.get<ApiResponse<PageResult<NoticeItem>>>('/api/admin/notice/page', { params });
