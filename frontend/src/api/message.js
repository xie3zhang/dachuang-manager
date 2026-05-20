import http from '@/api/http';
export const pageMessageApi = (params) => http.get('/api/message/page', { params });
export const readMessageApi = (id) => http.put(`/api/message/${id}/read`);
export const unreadMessageCountApi = () => http.get('/api/message/unread/count');
export const chatContactsApi = () => http.get('/api/message/chat/contacts');
export const chatHistoryApi = (params) => http.get('/api/message/chat/history', { params });
export const sendChatApi = (payload) => http.post('/api/message/chat/send', payload);
export const adminPublishNoticeApi = (payload) => http.post('/api/admin/notice', payload);
export const adminPageNoticeApi = (params) => http.get('/api/admin/notice/page', { params });
