import { computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { logoutApi } from '@/api/auth';
import { useMessageStore } from '@/store/message';
import { useUserStore } from '@/store/user';
const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const messageStore = useMessageStore();
const roleLabelMap = {
    student: '学生',
    teacher: '教师',
    admin: '管理员'
};
const menuMap = {
    student: [
        { path: '/student/dashboard', title: '学生首页' },
        { path: '/student/project/apply', title: '项目申报' },
        { path: '/student/project/list', title: '我的项目' },
        { path: '/student/project/progress', title: '过程管理' },
        { path: '/student/project/closure', title: '结题成果' },
        { path: '/student/fund-usage', title: '经费使用' },
        { path: '/student/chat', title: '在线咨询', showUnreadBadge: true }
    ],
    teacher: [
        { path: '/teacher/dashboard', title: '教师首页' },
        { path: '/teacher/review', title: '教师评审' },
        { path: '/teacher/log', title: '指导日志' },
        { path: '/teacher/chat', title: '在线咨询', showUnreadBadge: true }
    ],
    admin: [
        { path: '/admin/dashboard', title: '管理员首页' },
        { path: '/admin/user', title: '用户管理' },
        { path: '/admin/project', title: '项目管理' },
        { path: '/admin/report', title: '统计报表' },
        { path: '/admin/fund-usage', title: '经费使用' },
        { path: '/admin/notice', title: '公告管理' },
        { path: '/admin/workflow', title: '流程配置' },
        { path: '/admin/setting', title: '系统设置' }
    ]
};
const menuItems = computed(() => {
    const role = userStore.role;
    if (!role)
        return [];
    return menuMap[role];
});
const roleLabel = computed(() => roleLabelMap[userStore.role] || '未登录');
const unreadCount = computed(() => messageStore.unreadCount);
const pageTitle = computed(() => {
    if (typeof route.meta.title === 'string' && route.meta.title) {
        return route.meta.title;
    }
    return '系统主页';
});
const handleLogout = async () => {
    try {
        await logoutApi();
    }
    catch (_error) {
        // Ignore network exception and enforce local logout.
    }
    finally {
        userStore.clearAuth();
        messageStore.reset();
        ElMessage.success('已退出登录');
        await router.push('/login');
    }
};
onMounted(() => {
    if (userStore.isLoggedIn) {
        void messageStore.initMessageChannel();
    }
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
const __VLS_0 = {}.ElContainer;
/** @type {[typeof __VLS_components.ElContainer, typeof __VLS_components.elContainer, typeof __VLS_components.ElContainer, typeof __VLS_components.elContainer, ]} */ ;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({
    ...{ class: "layout-root" },
}));
const __VLS_2 = __VLS_1({
    ...{ class: "layout-root" },
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
var __VLS_4 = {};
__VLS_3.slots.default;
const __VLS_5 = {}.ElAside;
/** @type {[typeof __VLS_components.ElAside, typeof __VLS_components.elAside, typeof __VLS_components.ElAside, typeof __VLS_components.elAside, ]} */ ;
// @ts-ignore
const __VLS_6 = __VLS_asFunctionalComponent(__VLS_5, new __VLS_5({
    width: "220px",
    ...{ class: "layout-aside" },
}));
const __VLS_7 = __VLS_6({
    width: "220px",
    ...{ class: "layout-aside" },
}, ...__VLS_functionalComponentArgsRest(__VLS_6));
__VLS_8.slots.default;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "logo" },
});
const __VLS_9 = {}.ElMenu;
/** @type {[typeof __VLS_components.ElMenu, typeof __VLS_components.elMenu, typeof __VLS_components.ElMenu, typeof __VLS_components.elMenu, ]} */ ;
// @ts-ignore
const __VLS_10 = __VLS_asFunctionalComponent(__VLS_9, new __VLS_9({
    router: true,
    defaultActive: (__VLS_ctx.$route.path),
    ...{ class: "menu" },
}));
const __VLS_11 = __VLS_10({
    router: true,
    defaultActive: (__VLS_ctx.$route.path),
    ...{ class: "menu" },
}, ...__VLS_functionalComponentArgsRest(__VLS_10));
__VLS_12.slots.default;
for (const [item] of __VLS_getVForSourceType((__VLS_ctx.menuItems))) {
    const __VLS_13 = {}.ElMenuItem;
    /** @type {[typeof __VLS_components.ElMenuItem, typeof __VLS_components.elMenuItem, typeof __VLS_components.ElMenuItem, typeof __VLS_components.elMenuItem, ]} */ ;
    // @ts-ignore
    const __VLS_14 = __VLS_asFunctionalComponent(__VLS_13, new __VLS_13({
        key: (item.path),
        index: (item.path),
    }));
    const __VLS_15 = __VLS_14({
        key: (item.path),
        index: (item.path),
    }, ...__VLS_functionalComponentArgsRest(__VLS_14));
    __VLS_16.slots.default;
    const __VLS_17 = {}.ElBadge;
    /** @type {[typeof __VLS_components.ElBadge, typeof __VLS_components.elBadge, typeof __VLS_components.ElBadge, typeof __VLS_components.elBadge, ]} */ ;
    // @ts-ignore
    const __VLS_18 = __VLS_asFunctionalComponent(__VLS_17, new __VLS_17({
        value: (__VLS_ctx.unreadCount),
        hidden: (!item.showUnreadBadge || __VLS_ctx.unreadCount <= 0),
    }));
    const __VLS_19 = __VLS_18({
        value: (__VLS_ctx.unreadCount),
        hidden: (!item.showUnreadBadge || __VLS_ctx.unreadCount <= 0),
    }, ...__VLS_functionalComponentArgsRest(__VLS_18));
    __VLS_20.slots.default;
    (item.title);
    var __VLS_20;
    var __VLS_16;
}
var __VLS_12;
var __VLS_8;
const __VLS_21 = {}.ElContainer;
/** @type {[typeof __VLS_components.ElContainer, typeof __VLS_components.elContainer, typeof __VLS_components.ElContainer, typeof __VLS_components.elContainer, ]} */ ;
// @ts-ignore
const __VLS_22 = __VLS_asFunctionalComponent(__VLS_21, new __VLS_21({}));
const __VLS_23 = __VLS_22({}, ...__VLS_functionalComponentArgsRest(__VLS_22));
__VLS_24.slots.default;
const __VLS_25 = {}.ElHeader;
/** @type {[typeof __VLS_components.ElHeader, typeof __VLS_components.elHeader, typeof __VLS_components.ElHeader, typeof __VLS_components.elHeader, ]} */ ;
// @ts-ignore
const __VLS_26 = __VLS_asFunctionalComponent(__VLS_25, new __VLS_25({
    ...{ class: "layout-header" },
}));
const __VLS_27 = __VLS_26({
    ...{ class: "layout-header" },
}, ...__VLS_functionalComponentArgsRest(__VLS_26));
__VLS_28.slots.default;
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
(__VLS_ctx.pageTitle);
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "header-actions" },
});
const __VLS_29 = {}.ElTag;
/** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
// @ts-ignore
const __VLS_30 = __VLS_asFunctionalComponent(__VLS_29, new __VLS_29({
    type: "primary",
}));
const __VLS_31 = __VLS_30({
    type: "primary",
}, ...__VLS_functionalComponentArgsRest(__VLS_30));
__VLS_32.slots.default;
(__VLS_ctx.roleLabel);
var __VLS_32;
const __VLS_33 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_34 = __VLS_asFunctionalComponent(__VLS_33, new __VLS_33({
    ...{ 'onClick': {} },
    text: true,
    type: "primary",
}));
const __VLS_35 = __VLS_34({
    ...{ 'onClick': {} },
    text: true,
    type: "primary",
}, ...__VLS_functionalComponentArgsRest(__VLS_34));
let __VLS_37;
let __VLS_38;
let __VLS_39;
const __VLS_40 = {
    onClick: (__VLS_ctx.handleLogout)
};
__VLS_36.slots.default;
var __VLS_36;
var __VLS_28;
const __VLS_41 = {}.ElMain;
/** @type {[typeof __VLS_components.ElMain, typeof __VLS_components.elMain, typeof __VLS_components.ElMain, typeof __VLS_components.elMain, ]} */ ;
// @ts-ignore
const __VLS_42 = __VLS_asFunctionalComponent(__VLS_41, new __VLS_41({
    ...{ class: "layout-main" },
}));
const __VLS_43 = __VLS_42({
    ...{ class: "layout-main" },
}, ...__VLS_functionalComponentArgsRest(__VLS_42));
__VLS_44.slots.default;
const __VLS_45 = {}.RouterView;
/** @type {[typeof __VLS_components.RouterView, ]} */ ;
// @ts-ignore
const __VLS_46 = __VLS_asFunctionalComponent(__VLS_45, new __VLS_45({}));
const __VLS_47 = __VLS_46({}, ...__VLS_functionalComponentArgsRest(__VLS_46));
var __VLS_44;
var __VLS_24;
var __VLS_3;
/** @type {__VLS_StyleScopedClasses['layout-root']} */ ;
/** @type {__VLS_StyleScopedClasses['layout-aside']} */ ;
/** @type {__VLS_StyleScopedClasses['logo']} */ ;
/** @type {__VLS_StyleScopedClasses['menu']} */ ;
/** @type {__VLS_StyleScopedClasses['layout-header']} */ ;
/** @type {__VLS_StyleScopedClasses['header-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['layout-main']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            menuItems: menuItems,
            roleLabel: roleLabel,
            unreadCount: unreadCount,
            pageTitle: pageTitle,
            handleLogout: handleLogout,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
