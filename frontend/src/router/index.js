import { createRouter, createWebHistory } from 'vue-router';
import AppLayout from '@/components/AppLayout.vue';
import LoginPage from '@/pages/LoginPage.vue';
import RegisterPage from '@/pages/RegisterPage.vue';
import StudentDashboardPage from '@/pages/StudentDashboardPage.vue';
import TeacherDashboardPage from '@/pages/TeacherDashboardPage.vue';
import AdminDashboardPage from '@/pages/AdminDashboardPage.vue';
import AdminUserPage from '@/pages/AdminUserPage.vue';
import StudentProjectApplyPage from '@/pages/StudentProjectApplyPage.vue';
import StudentProjectListPage from '@/pages/StudentProjectListPage.vue';
import AdminProjectPage from '@/pages/AdminProjectPage.vue';
import StudentProjectProgressPage from '@/pages/StudentProjectProgressPage.vue';
import StudentProjectClosurePage from '@/pages/StudentProjectClosurePage.vue';
import StudentChatPage from '@/pages/StudentChatPage.vue';
import TeacherReviewPage from '@/pages/TeacherReviewPage.vue';
import TeacherLogPage from '@/pages/TeacherLogPage.vue';
import TeacherChatPage from '@/pages/TeacherChatPage.vue';
import AdminReportPage from '@/pages/AdminReportPage.vue';
import AdminNoticePage from '@/pages/AdminNoticePage.vue';
import AdminWorkflowPage from '@/pages/AdminWorkflowPage.vue';
import AdminSettingPage from '@/pages/AdminSettingPage.vue';
import StudentFundUsagePage from '@/pages/StudentFundUsagePage.vue';
import AdminFundUsagePage from '@/pages/AdminFundUsagePage.vue';
import ForbiddenPage from '@/pages/ForbiddenPage.vue';
import { pinia } from '@/store';
import { useUserStore } from '@/store/user';
const routes = [
    {
        path: '/login',
        name: 'login',
        component: LoginPage,
        meta: { title: '登录' }
    },
    {
        path: '/register',
        name: 'register',
        component: RegisterPage,
        meta: { title: '注册' }
    },
    {
        path: '/',
        component: AppLayout,
        children: [
            {
                path: '',
                redirect: '/login'
            },
            {
                path: '/student/dashboard',
                name: 'student-dashboard',
                component: StudentDashboardPage,
                meta: { title: '学生首页', roles: ['student'] }
            },
            {
                path: '/student/project/apply',
                name: 'student-project-apply',
                component: StudentProjectApplyPage,
                meta: { title: '项目申报', roles: ['student'] }
            },
            {
                path: '/student/project/list',
                name: 'student-project-list',
                component: StudentProjectListPage,
                meta: { title: '我的项目', roles: ['student'] }
            },
            {
                path: '/student/project/progress',
                name: 'student-project-progress',
                component: StudentProjectProgressPage,
                meta: { title: '过程管理', roles: ['student'] }
            },
            {
                path: '/student/project/closure',
                name: 'student-project-closure',
                component: StudentProjectClosurePage,
                meta: { title: '结题成果', roles: ['student'] }
            },
            {
                path: '/student/fund-usage',
                name: 'student-fund-usage',
                component: StudentFundUsagePage,
                meta: { title: '经费使用', roles: ['student'] }
            },
            {
                path: '/student/chat',
                name: 'student-chat',
                component: StudentChatPage,
                meta: { title: '在线咨询', roles: ['student'] }
            },
            {
                path: '/teacher/dashboard',
                name: 'teacher-dashboard',
                component: TeacherDashboardPage,
                meta: { title: '教师首页', roles: ['teacher'] }
            },
            {
                path: '/teacher/review',
                name: 'teacher-review',
                component: TeacherReviewPage,
                meta: { title: '教师评审', roles: ['teacher'] }
            },
            {
                path: '/teacher/log',
                name: 'teacher-log',
                component: TeacherLogPage,
                meta: { title: '指导日志', roles: ['teacher'] }
            },
            {
                path: '/teacher/chat',
                name: 'teacher-chat',
                component: TeacherChatPage,
                meta: { title: '在线咨询', roles: ['teacher'] }
            },
            {
                path: '/admin/dashboard',
                name: 'admin-dashboard',
                component: AdminDashboardPage,
                meta: { title: '管理员首页', roles: ['admin'] }
            },
            {
                path: '/admin/user',
                name: 'admin-user',
                component: AdminUserPage,
                meta: { title: '用户管理', roles: ['admin'] }
            },
            {
                path: '/admin/project',
                name: 'admin-project',
                component: AdminProjectPage,
                meta: { title: '项目管理', roles: ['admin'] }
            },
            {
                path: '/admin/report',
                name: 'admin-report',
                component: AdminReportPage,
                meta: { title: '统计报表', roles: ['admin'] }
            },
            {
                path: '/admin/fund-usage',
                name: 'admin-fund-usage',
                component: AdminFundUsagePage,
                meta: { title: '经费使用', roles: ['admin'] }
            },
            {
                path: '/admin/notice',
                name: 'admin-notice',
                component: AdminNoticePage,
                meta: { title: '公告管理', roles: ['admin'] }
            },
            {
                path: '/admin/workflow',
                name: 'admin-workflow',
                component: AdminWorkflowPage,
                meta: { title: '流程配置', roles: ['admin'] }
            },
            {
                path: '/admin/setting',
                name: 'admin-setting',
                component: AdminSettingPage,
                meta: { title: '系统设置', roles: ['admin'] }
            }
        ]
    },
    {
        path: '/403',
        name: 'forbidden',
        component: ForbiddenPage,
        meta: { title: '无权限' }
    },
    {
        path: '/:pathMatch(.*)*',
        redirect: '/login'
    }
];
const router = createRouter({
    history: createWebHistory(),
    routes
});
router.beforeEach((to) => {
    const userStore = useUserStore(pinia);
    userStore.hydrate();
    if (to.path === '/login' || to.path === '/register') {
        if (userStore.isLoggedIn) {
            return userStore.homePath;
        }
        return true;
    }
    if (!userStore.isLoggedIn) {
        return {
            path: '/login',
            query: { redirect: to.fullPath }
        };
    }
    const requiredRoles = to.meta.roles;
    if (requiredRoles && requiredRoles.length > 0) {
        if (!userStore.role || !requiredRoles.includes(userStore.role)) {
            return '/403';
        }
    }
    return true;
});
export default router;
