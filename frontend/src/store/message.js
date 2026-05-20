import { defineStore } from 'pinia';
import { unreadMessageCountApi } from '@/api/message';
import { useUserStore } from '@/store/user';
let socket = null;
const listeners = new Set();
function resolveSocketUrl(token) {
    const explicit = import.meta.env.VITE_WS_BASE_URL?.trim();
    if (explicit) {
        return `${explicit.replace(/\/$/, '')}/ws/chat?token=${encodeURIComponent(token)}`;
    }
    const apiBase = import.meta.env.VITE_API_BASE_URL?.trim() || 'http://localhost:8080';
    const wsBase = apiBase.replace(/^http/i, 'ws').replace(/\/$/, '');
    return `${wsBase}/ws/chat?token=${encodeURIComponent(token)}`;
}
export const useMessageStore = defineStore('message', {
    state: () => ({
        unreadCount: 0,
        socketConnected: false
    }),
    actions: {
        async fetchUnreadCount() {
            const userStore = useUserStore();
            if (!userStore.isLoggedIn) {
                this.unreadCount = 0;
                return;
            }
            try {
                const { data } = await unreadMessageCountApi();
                if (data.code === 200) {
                    this.unreadCount = data.data.count || 0;
                }
            }
            catch (_error) {
                // Keep current badge state when network is unstable.
            }
        },
        connectSocket() {
            const userStore = useUserStore();
            userStore.hydrate();
            if (!userStore.token) {
                return;
            }
            if (socket && (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING)) {
                return;
            }
            socket = new WebSocket(resolveSocketUrl(userStore.token));
            socket.onopen = () => {
                this.socketConnected = true;
            };
            socket.onclose = () => {
                this.socketConnected = false;
            };
            socket.onerror = () => {
                this.socketConnected = false;
            };
            socket.onmessage = (event) => {
                try {
                    const payload = JSON.parse(event.data);
                    if (payload.event === 'UNREAD_COUNT') {
                        this.unreadCount = Number(payload.data?.count || 0);
                    }
                    listeners.forEach((listener) => listener(payload.event, payload.data));
                }
                catch (_error) {
                    // Ignore non-JSON frames.
                }
            };
        },
        disconnectSocket() {
            if (socket) {
                socket.close();
                socket = null;
            }
            this.socketConnected = false;
        },
        sendChatSocketMessage(payload) {
            if (!socket || socket.readyState !== WebSocket.OPEN) {
                return false;
            }
            socket.send(JSON.stringify(payload));
            return true;
        },
        addSocketListener(listener) {
            listeners.add(listener);
            return () => {
                listeners.delete(listener);
            };
        },
        async initMessageChannel() {
            await this.fetchUnreadCount();
            this.connectSocket();
        },
        reset() {
            this.unreadCount = 0;
            this.disconnectSocket();
            listeners.clear();
        }
    }
});
