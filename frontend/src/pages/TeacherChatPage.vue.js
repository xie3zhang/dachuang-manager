import { computed, onMounted, onUnmounted, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import { chatContactsApi, chatHistoryApi, pageMessageApi, readMessageApi, sendChatApi } from '@/api/message';
import { useMessageStore } from '@/store/message';
import { useUserStore } from '@/store/user';
import { labelMessageType } from '@/utils/labels';
const roleLabelMap = {
    student: '学生',
    teacher: '教师',
    admin: '管理员'
};
const userStore = useUserStore();
const messageStore = useMessageStore();
const contacts = ref([]);
const activeContactId = ref(null);
const chatMessages = ref([]);
const inboxList = ref([]);
const draftMessage = ref('');
const chatLoading = ref(false);
const inboxLoading = ref(false);
const sendLoading = ref(false);
let removeSocketListener = null;
const activeContact = computed(() => contacts.value.find((item) => item.userId === activeContactId.value) || null);
const currentUserId = computed(() => userStore.user?.id || 0);
const sortMessages = (list) => [...list].sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());
const isMine = (msg) => msg.senderId === currentUserId.value;
const messageTypeLabel = (type) => {
    return labelMessageType(type);
};
const messageTagType = (type) => {
    if (type === 'NOTICE')
        return 'warning';
    if (type === 'REVIEW_RESULT')
        return 'success';
    if (type === 'CHAT')
        return 'primary';
    return 'info';
};
const loadContacts = async () => {
    const { data } = await chatContactsApi();
    if (data.code !== 200) {
        ElMessage.error(data.message || '联系人加载失败');
        return;
    }
    contacts.value = data.data || [];
    if (!activeContactId.value && contacts.value.length > 0) {
        activeContactId.value = contacts.value[0].userId;
        await loadHistory(activeContactId.value);
    }
};
const loadHistory = async (peerUserId) => {
    try {
        chatLoading.value = true;
        const { data } = await chatHistoryApi({ peerUserId, page: 1, size: 100 });
        if (data.code !== 200) {
            ElMessage.error(data.message || '会话加载失败');
            return;
        }
        chatMessages.value = sortMessages(data.data.list || []);
    }
    finally {
        chatLoading.value = false;
    }
};
const reloadCurrentHistory = async () => {
    if (!activeContactId.value)
        return;
    await loadHistory(activeContactId.value);
};
const loadInbox = async () => {
    try {
        inboxLoading.value = true;
        const { data } = await pageMessageApi({ page: 1, size: 50 });
        if (data.code !== 200) {
            ElMessage.error(data.message || '消息加载失败');
            return;
        }
        inboxList.value = data.data.list || [];
    }
    finally {
        inboxLoading.value = false;
    }
};
const selectContact = async (userId) => {
    activeContactId.value = userId;
    await loadHistory(userId);
};
const upsertChatMessage = (message) => {
    const peerId = activeContactId.value;
    if (!peerId)
        return;
    const relatedToCurrentSession = (message.senderId === currentUserId.value && message.receiverId === peerId) ||
        (message.senderId === peerId && message.receiverId === currentUserId.value);
    if (!relatedToCurrentSession) {
        return;
    }
    if (chatMessages.value.some((item) => item.id === message.id)) {
        return;
    }
    chatMessages.value = sortMessages([...chatMessages.value, message]);
};
const sendChat = async () => {
    if (!activeContactId.value) {
        ElMessage.warning('请先选择咨询对象');
        return;
    }
    const content = draftMessage.value.trim();
    if (!content) {
        ElMessage.warning('请输入消息内容');
        return;
    }
    const payload = {
        toUserId: activeContactId.value,
        content
    };
    try {
        sendLoading.value = true;
        const sentBySocket = messageStore.sendChatSocketMessage(payload);
        if (!sentBySocket) {
            const { data } = await sendChatApi(payload);
            if (data.code !== 200) {
                ElMessage.error(data.message || '发送失败');
                return;
            }
            upsertChatMessage(data.data);
        }
        draftMessage.value = '';
    }
    catch (_error) {
        ElMessage.error('发送失败');
    }
    finally {
        sendLoading.value = false;
    }
};
const markRead = async (id) => {
    const { data } = await readMessageApi(id);
    if (data.code !== 200) {
        ElMessage.error(data.message || '操作失败');
        return;
    }
    const target = inboxList.value.find((item) => item.id === id);
    if (target)
        target.readFlag = 1;
    await messageStore.fetchUnreadCount();
};
onMounted(async () => {
    await messageStore.initMessageChannel();
    await loadContacts();
    await loadInbox();
    removeSocketListener = messageStore.addSocketListener((event, data) => {
        if (event === 'CHAT_MESSAGE') {
            upsertChatMessage(data);
            return;
        }
        if (event === 'MESSAGE') {
            inboxList.value = [data, ...inboxList.value];
            return;
        }
        if (event === 'CHAT_ERROR') {
            ElMessage.error(data?.message || '聊天发送失败');
        }
    });
});
onUnmounted(() => {
    if (removeSocketListener) {
        removeSocketListener();
        removeSocketListener = null;
    }
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
/** @type {__VLS_StyleScopedClasses['contact-item']} */ ;
/** @type {__VLS_StyleScopedClasses['contact-item']} */ ;
/** @type {__VLS_StyleScopedClasses['contact-item']} */ ;
/** @type {__VLS_StyleScopedClasses['chat-bubble']} */ ;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "chat-page" },
});
const __VLS_0 = {}.ElRow;
/** @type {[typeof __VLS_components.ElRow, typeof __VLS_components.elRow, typeof __VLS_components.ElRow, typeof __VLS_components.elRow, ]} */ ;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({
    gutter: (16),
}));
const __VLS_2 = __VLS_1({
    gutter: (16),
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
__VLS_3.slots.default;
const __VLS_4 = {}.ElCol;
/** @type {[typeof __VLS_components.ElCol, typeof __VLS_components.elCol, typeof __VLS_components.ElCol, typeof __VLS_components.elCol, ]} */ ;
// @ts-ignore
const __VLS_5 = __VLS_asFunctionalComponent(__VLS_4, new __VLS_4({
    span: (7),
}));
const __VLS_6 = __VLS_5({
    span: (7),
}, ...__VLS_functionalComponentArgsRest(__VLS_5));
__VLS_7.slots.default;
const __VLS_8 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_9 = __VLS_asFunctionalComponent(__VLS_8, new __VLS_8({}));
const __VLS_10 = __VLS_9({}, ...__VLS_functionalComponentArgsRest(__VLS_9));
__VLS_11.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_11.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_12 = {}.ElScrollbar;
/** @type {[typeof __VLS_components.ElScrollbar, typeof __VLS_components.elScrollbar, typeof __VLS_components.ElScrollbar, typeof __VLS_components.elScrollbar, ]} */ ;
// @ts-ignore
const __VLS_13 = __VLS_asFunctionalComponent(__VLS_12, new __VLS_12({
    height: "460px",
}));
const __VLS_14 = __VLS_13({
    height: "460px",
}, ...__VLS_functionalComponentArgsRest(__VLS_13));
__VLS_15.slots.default;
for (const [item] of __VLS_getVForSourceType((__VLS_ctx.contacts))) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ onClick: (...[$event]) => {
                __VLS_ctx.selectContact(item.userId);
            } },
        key: (item.userId),
        ...{ class: (['contact-item', { active: item.userId === __VLS_ctx.activeContactId }]) },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "line-1" },
    });
    (item.username);
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "line-2" },
    });
    (__VLS_ctx.roleLabelMap[item.roleCode] || item.roleCode);
}
var __VLS_15;
var __VLS_11;
var __VLS_7;
const __VLS_16 = {}.ElCol;
/** @type {[typeof __VLS_components.ElCol, typeof __VLS_components.elCol, typeof __VLS_components.ElCol, typeof __VLS_components.elCol, ]} */ ;
// @ts-ignore
const __VLS_17 = __VLS_asFunctionalComponent(__VLS_16, new __VLS_16({
    span: (17),
}));
const __VLS_18 = __VLS_17({
    span: (17),
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
__VLS_19.slots.default;
const __VLS_20 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_21 = __VLS_asFunctionalComponent(__VLS_20, new __VLS_20({}));
const __VLS_22 = __VLS_21({}, ...__VLS_functionalComponentArgsRest(__VLS_21));
__VLS_23.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_23.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "header-row" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
    (__VLS_ctx.activeContact ? `与 ${__VLS_ctx.activeContact.username} 在线咨询` : '在线咨询');
    const __VLS_24 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_25 = __VLS_asFunctionalComponent(__VLS_24, new __VLS_24({
        ...{ 'onClick': {} },
        size: "small",
    }));
    const __VLS_26 = __VLS_25({
        ...{ 'onClick': {} },
        size: "small",
    }, ...__VLS_functionalComponentArgsRest(__VLS_25));
    let __VLS_28;
    let __VLS_29;
    let __VLS_30;
    const __VLS_31 = {
        onClick: (__VLS_ctx.reloadCurrentHistory)
    };
    __VLS_27.slots.default;
    var __VLS_27;
}
const __VLS_32 = {}.ElScrollbar;
/** @type {[typeof __VLS_components.ElScrollbar, typeof __VLS_components.elScrollbar, typeof __VLS_components.ElScrollbar, typeof __VLS_components.elScrollbar, ]} */ ;
// @ts-ignore
const __VLS_33 = __VLS_asFunctionalComponent(__VLS_32, new __VLS_32({
    height: "360px",
}));
const __VLS_34 = __VLS_33({
    height: "360px",
}, ...__VLS_functionalComponentArgsRest(__VLS_33));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.chatLoading) }, null, null);
__VLS_35.slots.default;
if (__VLS_ctx.chatMessages.length > 0) {
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "message-list" },
    });
    for (const [msg] of __VLS_getVForSourceType((__VLS_ctx.chatMessages))) {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
            key: (msg.id),
            ...{ class: (['chat-bubble', __VLS_ctx.isMine(msg) ? 'mine' : 'other']) },
        });
        __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
            ...{ class: "chat-content" },
        });
        (msg.content);
        __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
            ...{ class: "chat-time" },
        });
        (msg.createdAt);
    }
}
else {
    const __VLS_36 = {}.ElEmpty;
    /** @type {[typeof __VLS_components.ElEmpty, typeof __VLS_components.elEmpty, ]} */ ;
    // @ts-ignore
    const __VLS_37 = __VLS_asFunctionalComponent(__VLS_36, new __VLS_36({
        image: (__VLS_ctx.emptyImage),
        description: "暂无聊天记录",
    }));
    const __VLS_38 = __VLS_37({
        image: (__VLS_ctx.emptyImage),
        description: "暂无聊天记录",
    }, ...__VLS_functionalComponentArgsRest(__VLS_37));
}
var __VLS_35;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "chat-input" },
});
const __VLS_40 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_41 = __VLS_asFunctionalComponent(__VLS_40, new __VLS_40({
    modelValue: (__VLS_ctx.draftMessage),
    type: "textarea",
    rows: (3),
    maxlength: (500),
    showWordLimit: true,
    placeholder: "请输入咨询内容",
}));
const __VLS_42 = __VLS_41({
    modelValue: (__VLS_ctx.draftMessage),
    type: "textarea",
    rows: (3),
    maxlength: (500),
    showWordLimit: true,
    placeholder: "请输入咨询内容",
}, ...__VLS_functionalComponentArgsRest(__VLS_41));
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "actions" },
});
const __VLS_44 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_45 = __VLS_asFunctionalComponent(__VLS_44, new __VLS_44({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.sendLoading),
}));
const __VLS_46 = __VLS_45({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.sendLoading),
}, ...__VLS_functionalComponentArgsRest(__VLS_45));
let __VLS_48;
let __VLS_49;
let __VLS_50;
const __VLS_51 = {
    onClick: (__VLS_ctx.sendChat)
};
__VLS_47.slots.default;
var __VLS_47;
var __VLS_23;
var __VLS_19;
var __VLS_3;
const __VLS_52 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_53 = __VLS_asFunctionalComponent(__VLS_52, new __VLS_52({
    ...{ class: "mt-16" },
}));
const __VLS_54 = __VLS_53({
    ...{ class: "mt-16" },
}, ...__VLS_functionalComponentArgsRest(__VLS_53));
__VLS_55.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_55.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "header-row" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
    const __VLS_56 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_57 = __VLS_asFunctionalComponent(__VLS_56, new __VLS_56({
        ...{ 'onClick': {} },
        size: "small",
    }));
    const __VLS_58 = __VLS_57({
        ...{ 'onClick': {} },
        size: "small",
    }, ...__VLS_functionalComponentArgsRest(__VLS_57));
    let __VLS_60;
    let __VLS_61;
    let __VLS_62;
    const __VLS_63 = {
        onClick: (__VLS_ctx.loadInbox)
    };
    __VLS_59.slots.default;
    var __VLS_59;
}
const __VLS_64 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_65 = __VLS_asFunctionalComponent(__VLS_64, new __VLS_64({
    data: (__VLS_ctx.inboxList),
}));
const __VLS_66 = __VLS_65({
    data: (__VLS_ctx.inboxList),
}, ...__VLS_functionalComponentArgsRest(__VLS_65));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.inboxLoading) }, null, null);
__VLS_67.slots.default;
{
    const { empty: __VLS_thisSlot } = __VLS_67.slots;
    const __VLS_68 = {}.ElEmpty;
    /** @type {[typeof __VLS_components.ElEmpty, typeof __VLS_components.elEmpty, ]} */ ;
    // @ts-ignore
    const __VLS_69 = __VLS_asFunctionalComponent(__VLS_68, new __VLS_68({
        image: (__VLS_ctx.emptyImage),
        description: "暂无站内消息",
    }));
    const __VLS_70 = __VLS_69({
        image: (__VLS_ctx.emptyImage),
        description: "暂无站内消息",
    }, ...__VLS_functionalComponentArgsRest(__VLS_69));
}
const __VLS_72 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_73 = __VLS_asFunctionalComponent(__VLS_72, new __VLS_72({
    prop: "senderUsername",
    label: "发送人",
    width: "120",
}));
const __VLS_74 = __VLS_73({
    prop: "senderUsername",
    label: "发送人",
    width: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_73));
const __VLS_76 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_77 = __VLS_asFunctionalComponent(__VLS_76, new __VLS_76({
    label: "类型",
    width: "120",
}));
const __VLS_78 = __VLS_77({
    label: "类型",
    width: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_77));
__VLS_79.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_79.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_80 = {}.ElTag;
    /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
    // @ts-ignore
    const __VLS_81 = __VLS_asFunctionalComponent(__VLS_80, new __VLS_80({
        type: (__VLS_ctx.messageTagType(row.msgType)),
    }));
    const __VLS_82 = __VLS_81({
        type: (__VLS_ctx.messageTagType(row.msgType)),
    }, ...__VLS_functionalComponentArgsRest(__VLS_81));
    __VLS_83.slots.default;
    (__VLS_ctx.messageTypeLabel(row.msgType));
    var __VLS_83;
}
var __VLS_79;
const __VLS_84 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_85 = __VLS_asFunctionalComponent(__VLS_84, new __VLS_84({
    prop: "content",
    label: "内容",
    minWidth: "320",
    showOverflowTooltip: true,
}));
const __VLS_86 = __VLS_85({
    prop: "content",
    label: "内容",
    minWidth: "320",
    showOverflowTooltip: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_85));
const __VLS_88 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_89 = __VLS_asFunctionalComponent(__VLS_88, new __VLS_88({
    prop: "createdAt",
    label: "时间",
    minWidth: "170",
}));
const __VLS_90 = __VLS_89({
    prop: "createdAt",
    label: "时间",
    minWidth: "170",
}, ...__VLS_functionalComponentArgsRest(__VLS_89));
const __VLS_92 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_93 = __VLS_asFunctionalComponent(__VLS_92, new __VLS_92({
    label: "状态",
    width: "120",
}));
const __VLS_94 = __VLS_93({
    label: "状态",
    width: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_93));
__VLS_95.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_95.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    if (row.readFlag === 0) {
        const __VLS_96 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_97 = __VLS_asFunctionalComponent(__VLS_96, new __VLS_96({
            ...{ 'onClick': {} },
            link: true,
            type: "primary",
        }));
        const __VLS_98 = __VLS_97({
            ...{ 'onClick': {} },
            link: true,
            type: "primary",
        }, ...__VLS_functionalComponentArgsRest(__VLS_97));
        let __VLS_100;
        let __VLS_101;
        let __VLS_102;
        const __VLS_103 = {
            onClick: (...[$event]) => {
                if (!(row.readFlag === 0))
                    return;
                __VLS_ctx.markRead(row.id);
            }
        };
        __VLS_99.slots.default;
        var __VLS_99;
    }
    else {
        const __VLS_104 = {}.ElTag;
        /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
        // @ts-ignore
        const __VLS_105 = __VLS_asFunctionalComponent(__VLS_104, new __VLS_104({
            type: "success",
        }));
        const __VLS_106 = __VLS_105({
            type: "success",
        }, ...__VLS_functionalComponentArgsRest(__VLS_105));
        __VLS_107.slots.default;
        var __VLS_107;
    }
}
var __VLS_95;
var __VLS_67;
var __VLS_55;
/** @type {__VLS_StyleScopedClasses['chat-page']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['line-1']} */ ;
/** @type {__VLS_StyleScopedClasses['line-2']} */ ;
/** @type {__VLS_StyleScopedClasses['header-row']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['message-list']} */ ;
/** @type {__VLS_StyleScopedClasses['chat-content']} */ ;
/** @type {__VLS_StyleScopedClasses['chat-time']} */ ;
/** @type {__VLS_StyleScopedClasses['chat-input']} */ ;
/** @type {__VLS_StyleScopedClasses['actions']} */ ;
/** @type {__VLS_StyleScopedClasses['mt-16']} */ ;
/** @type {__VLS_StyleScopedClasses['header-row']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            emptyImage: emptyImage,
            roleLabelMap: roleLabelMap,
            contacts: contacts,
            activeContactId: activeContactId,
            chatMessages: chatMessages,
            inboxList: inboxList,
            draftMessage: draftMessage,
            chatLoading: chatLoading,
            inboxLoading: inboxLoading,
            sendLoading: sendLoading,
            activeContact: activeContact,
            isMine: isMine,
            messageTypeLabel: messageTypeLabel,
            messageTagType: messageTagType,
            reloadCurrentHistory: reloadCurrentHistory,
            loadInbox: loadInbox,
            selectContact: selectContact,
            sendChat: sendChat,
            markRead: markRead,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
