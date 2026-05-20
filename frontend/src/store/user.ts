import { defineStore } from 'pinia';
import { getJSON, removeStorage, setJSON } from '@/utils/storage';

export type RoleCode = 'student' | 'teacher' | 'admin';

interface UserInfo {
  id: number;
  username: string;
  role: RoleCode;
}

interface UserState {
  token: string;
  tokenType: string;
  user: UserInfo | null;
}

const AUTH_STORAGE_KEY = 'dachuang-auth';

export const useUserStore = defineStore('user', {
  state: (): UserState => ({
    token: '',
    tokenType: 'Bearer',
    user: null
  }),
  getters: {
    isLoggedIn: (state): boolean => Boolean(state.token && state.user),
    role: (state): RoleCode | '' => state.user?.role ?? '',
    homePath(): string {
      if (this.role === 'student') return '/student/dashboard';
      if (this.role === 'teacher') return '/teacher/dashboard';
      if (this.role === 'admin') return '/admin/dashboard';
      return '/login';
    }
  },
  actions: {
    setAuth(payload: UserState) {
      this.token = payload.token;
      this.tokenType = payload.tokenType || 'Bearer';
      this.user = payload.user;
      setJSON(AUTH_STORAGE_KEY, {
        token: this.token,
        tokenType: this.tokenType,
        user: this.user
      });
    },
    hydrate() {
      if (this.token && this.user) return;
      const cached = getJSON<UserState>(AUTH_STORAGE_KEY);
      if (!cached) return;
      this.token = cached.token;
      this.tokenType = cached.tokenType || 'Bearer';
      this.user = cached.user;
    },
    clearAuth() {
      this.token = '';
      this.tokenType = 'Bearer';
      this.user = null;
      removeStorage(AUTH_STORAGE_KEY);
    }
  }
});

export type { UserInfo, UserState };

