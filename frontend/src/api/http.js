import axios from 'axios';
import router from '@/router';
import { pinia } from '@/store';
import { useUserStore } from '@/store/user';
import { ElMessage } from 'element-plus';
const http = axios.create({
    baseURL: import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:8080',
    timeout: 10000
});
http.interceptors.request.use((config) => {
    const userStore = useUserStore(pinia);
    userStore.hydrate();
    if (userStore.token) {
        config.headers.Authorization = `${userStore.tokenType} ${userStore.token}`;
    }
    return config;
});
http.interceptors.response.use((response) => response, (error) => {
    const userStore = useUserStore(pinia);
    if (error?.response?.status === 401) {
        userStore.clearAuth();
        if (router.currentRoute.value.path !== '/login') {
            ElMessage.error('登录已过期，请重新登录');
            void router.push('/login');
        }
    }
    return Promise.reject(error);
});
export default http;
