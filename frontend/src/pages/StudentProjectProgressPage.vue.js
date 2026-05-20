import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import AttachmentUpload from '@/components/AttachmentUpload.vue';
import { pageMessageApi, pageStudentChangeApi, pageStudentProgressApi, pageStudentTaskBookApi, readMessageApi, studentProjectOptionsApi, submitStudentChangeApi, submitStudentProgressApi, submitStudentTaskBookApi } from '@/api/process';
import { useMessageStore } from '@/store/message';
import { labelMessageType } from '@/utils/labels';
import { resolveFileUrl } from '@/utils/file';
const activeTab = ref('progress');
const messageStore = useMessageStore();
const submitLoading = ref(false);
const progressLoading = ref(false);
const changeLoading = ref(false);
const taskBookLoading = ref(false);
const messageLoading = ref(false);
const projectOptions = ref([]);
const progressList = ref([]);
const changeList = ref([]);
const taskBookList = ref([]);
const messageList = ref([]);
const statusLabel = {
    PENDING: '待审核',
    APPROVED: '已通过',
    REJECTED: '已驳回'
};
const statusTag = {
    PENDING: 'warning',
    APPROVED: 'success',
    REJECTED: 'danger'
};
const getStatusLabel = (status) => statusLabel[status];
const getStatusTag = (status) => statusTag[status];
const progressForm = reactive({
    projectId: undefined,
    reportTitle: '',
    reportContent: '',
    progressPercent: 0,
    filePath: ''
});
const changeForm = reactive({
    projectId: undefined,
    changeType: '',
    changeReason: '',
    beforeJson: '',
    afterJson: ''
});
const taskBookForm = reactive({
    projectId: undefined,
    taskTitle: '',
    taskContent: '',
    filePath: ''
});
const loadProjectOptions = async () => {
    const { data } = await studentProjectOptionsApi();
    if (data.code === 200) {
        projectOptions.value = data.data || [];
    }
};
const loadProgress = async () => {
    try {
        progressLoading.value = true;
        const { data } = await pageStudentProgressApi({ page: 1, size: 50 });
        if (data.code === 200)
            progressList.value = data.data.list || [];
    }
    finally {
        progressLoading.value = false;
    }
};
const loadChange = async () => {
    try {
        changeLoading.value = true;
        const { data } = await pageStudentChangeApi({ page: 1, size: 50 });
        if (data.code === 200)
            changeList.value = data.data.list || [];
    }
    finally {
        changeLoading.value = false;
    }
};
const loadMessages = async () => {
    try {
        messageLoading.value = true;
        const { data } = await pageMessageApi({ page: 1, size: 50 });
        if (data.code === 200)
            messageList.value = data.data.list || [];
    }
    finally {
        messageLoading.value = false;
    }
};
const loadTaskBook = async () => {
    try {
        taskBookLoading.value = true;
        const { data } = await pageStudentTaskBookApi({ page: 1, size: 50 });
        if (data.code === 200)
            taskBookList.value = data.data.list || [];
    }
    finally {
        taskBookLoading.value = false;
    }
};
const submitProgress = async () => {
    if (!progressForm.projectId || !progressForm.reportTitle.trim() || !progressForm.reportContent.trim()) {
        ElMessage.error('请完整填写进度报告');
        return;
    }
    try {
        submitLoading.value = true;
        const { data } = await submitStudentProgressApi({
            projectId: progressForm.projectId,
            reportTitle: progressForm.reportTitle.trim(),
            reportContent: progressForm.reportContent.trim(),
            progressPercent: progressForm.progressPercent,
            filePath: progressForm.filePath.trim() || undefined
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '提交失败');
            return;
        }
        ElMessage.success('进度报告提交成功');
        progressForm.reportTitle = '';
        progressForm.reportContent = '';
        progressForm.progressPercent = 0;
        progressForm.filePath = '';
        await loadProgress();
    }
    catch (_error) {
        ElMessage.error('提交失败');
    }
    finally {
        submitLoading.value = false;
    }
};
const submitChange = async () => {
    if (!changeForm.projectId || !changeForm.changeType.trim() || !changeForm.changeReason.trim()) {
        ElMessage.error('请完整填写变更申请');
        return;
    }
    try {
        submitLoading.value = true;
        const { data } = await submitStudentChangeApi({
            projectId: changeForm.projectId,
            changeType: changeForm.changeType.trim(),
            changeReason: changeForm.changeReason.trim(),
            beforeJson: changeForm.beforeJson.trim() || undefined,
            afterJson: changeForm.afterJson.trim() || undefined
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '提交失败');
            return;
        }
        ElMessage.success('变更申请提交成功');
        changeForm.changeType = '';
        changeForm.changeReason = '';
        changeForm.beforeJson = '';
        changeForm.afterJson = '';
        await loadChange();
    }
    catch (_error) {
        ElMessage.error('提交失败');
    }
    finally {
        submitLoading.value = false;
    }
};
const submitTaskBook = async () => {
    if (!taskBookForm.projectId || !taskBookForm.taskTitle.trim() || !taskBookForm.taskContent.trim()) {
        ElMessage.error('请完整填写任务书');
        return;
    }
    try {
        submitLoading.value = true;
        const { data } = await submitStudentTaskBookApi({
            projectId: taskBookForm.projectId,
            taskTitle: taskBookForm.taskTitle.trim(),
            taskContent: taskBookForm.taskContent.trim(),
            filePath: taskBookForm.filePath.trim() || undefined
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '提交失败');
            return;
        }
        ElMessage.success('任务书提交成功');
        taskBookForm.taskTitle = '';
        taskBookForm.taskContent = '';
        taskBookForm.filePath = '';
        await loadTaskBook();
    }
    catch (_error) {
        ElMessage.error('提交失败');
    }
    finally {
        submitLoading.value = false;
    }
};
const markRead = async (id) => {
    const { data } = await readMessageApi(id);
    if (data.code === 200) {
        ElMessage.success('已标记已读');
        await loadMessages();
        await messageStore.fetchUnreadCount();
    }
    else {
        ElMessage.error(data.message || '操作失败');
    }
};
onMounted(async () => {
    await loadProjectOptions();
    await loadProgress();
    await loadChange();
    await loadTaskBook();
    await loadMessages();
    await messageStore.fetchUnreadCount();
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "student-project-progress-page" },
});
const __VLS_0 = {}.ElTabs;
/** @type {[typeof __VLS_components.ElTabs, typeof __VLS_components.elTabs, typeof __VLS_components.ElTabs, typeof __VLS_components.elTabs, ]} */ ;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({
    modelValue: (__VLS_ctx.activeTab),
}));
const __VLS_2 = __VLS_1({
    modelValue: (__VLS_ctx.activeTab),
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
__VLS_3.slots.default;
const __VLS_4 = {}.ElTabPane;
/** @type {[typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, ]} */ ;
// @ts-ignore
const __VLS_5 = __VLS_asFunctionalComponent(__VLS_4, new __VLS_4({
    label: "进度报告",
    name: "progress",
}));
const __VLS_6 = __VLS_5({
    label: "进度报告",
    name: "progress",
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
const __VLS_12 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_13 = __VLS_asFunctionalComponent(__VLS_12, new __VLS_12({
    model: (__VLS_ctx.progressForm),
    labelWidth: "110px",
}));
const __VLS_14 = __VLS_13({
    model: (__VLS_ctx.progressForm),
    labelWidth: "110px",
}, ...__VLS_functionalComponentArgsRest(__VLS_13));
__VLS_15.slots.default;
const __VLS_16 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_17 = __VLS_asFunctionalComponent(__VLS_16, new __VLS_16({
    label: "项目",
}));
const __VLS_18 = __VLS_17({
    label: "项目",
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
__VLS_19.slots.default;
const __VLS_20 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_21 = __VLS_asFunctionalComponent(__VLS_20, new __VLS_20({
    modelValue: (__VLS_ctx.progressForm.projectId),
    placeholder: "请选择项目",
}));
const __VLS_22 = __VLS_21({
    modelValue: (__VLS_ctx.progressForm.projectId),
    placeholder: "请选择项目",
}, ...__VLS_functionalComponentArgsRest(__VLS_21));
__VLS_23.slots.default;
for (const [item] of __VLS_getVForSourceType((__VLS_ctx.projectOptions))) {
    const __VLS_24 = {}.ElOption;
    /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
    // @ts-ignore
    const __VLS_25 = __VLS_asFunctionalComponent(__VLS_24, new __VLS_24({
        key: (item.id),
        label: (`${item.projectNo} - ${item.projectName}`),
        value: (item.id),
    }));
    const __VLS_26 = __VLS_25({
        key: (item.id),
        label: (`${item.projectNo} - ${item.projectName}`),
        value: (item.id),
    }, ...__VLS_functionalComponentArgsRest(__VLS_25));
}
var __VLS_23;
var __VLS_19;
const __VLS_28 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_29 = __VLS_asFunctionalComponent(__VLS_28, new __VLS_28({
    label: "报告标题",
}));
const __VLS_30 = __VLS_29({
    label: "报告标题",
}, ...__VLS_functionalComponentArgsRest(__VLS_29));
__VLS_31.slots.default;
const __VLS_32 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_33 = __VLS_asFunctionalComponent(__VLS_32, new __VLS_32({
    modelValue: (__VLS_ctx.progressForm.reportTitle),
}));
const __VLS_34 = __VLS_33({
    modelValue: (__VLS_ctx.progressForm.reportTitle),
}, ...__VLS_functionalComponentArgsRest(__VLS_33));
var __VLS_31;
const __VLS_36 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent(__VLS_36, new __VLS_36({
    label: "进度百分比",
}));
const __VLS_38 = __VLS_37({
    label: "进度百分比",
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
__VLS_39.slots.default;
const __VLS_40 = {}.ElInputNumber;
/** @type {[typeof __VLS_components.ElInputNumber, typeof __VLS_components.elInputNumber, ]} */ ;
// @ts-ignore
const __VLS_41 = __VLS_asFunctionalComponent(__VLS_40, new __VLS_40({
    modelValue: (__VLS_ctx.progressForm.progressPercent),
    min: (0),
    max: (100),
}));
const __VLS_42 = __VLS_41({
    modelValue: (__VLS_ctx.progressForm.progressPercent),
    min: (0),
    max: (100),
}, ...__VLS_functionalComponentArgsRest(__VLS_41));
var __VLS_39;
const __VLS_44 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_45 = __VLS_asFunctionalComponent(__VLS_44, new __VLS_44({
    label: "报告内容",
}));
const __VLS_46 = __VLS_45({
    label: "报告内容",
}, ...__VLS_functionalComponentArgsRest(__VLS_45));
__VLS_47.slots.default;
const __VLS_48 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_49 = __VLS_asFunctionalComponent(__VLS_48, new __VLS_48({
    modelValue: (__VLS_ctx.progressForm.reportContent),
    type: "textarea",
    rows: (4),
}));
const __VLS_50 = __VLS_49({
    modelValue: (__VLS_ctx.progressForm.reportContent),
    type: "textarea",
    rows: (4),
}, ...__VLS_functionalComponentArgsRest(__VLS_49));
var __VLS_47;
const __VLS_52 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_53 = __VLS_asFunctionalComponent(__VLS_52, new __VLS_52({
    label: "附件路径",
}));
const __VLS_54 = __VLS_53({
    label: "附件路径",
}, ...__VLS_functionalComponentArgsRest(__VLS_53));
__VLS_55.slots.default;
/** @type {[typeof AttachmentUpload, ]} */ ;
// @ts-ignore
const __VLS_56 = __VLS_asFunctionalComponent(AttachmentUpload, new AttachmentUpload({
    modelValue: (__VLS_ctx.progressForm.filePath),
    module: "project-progress",
}));
const __VLS_57 = __VLS_56({
    modelValue: (__VLS_ctx.progressForm.filePath),
    module: "project-progress",
}, ...__VLS_functionalComponentArgsRest(__VLS_56));
var __VLS_55;
const __VLS_59 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_60 = __VLS_asFunctionalComponent(__VLS_59, new __VLS_59({}));
const __VLS_61 = __VLS_60({}, ...__VLS_functionalComponentArgsRest(__VLS_60));
__VLS_62.slots.default;
const __VLS_63 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_64 = __VLS_asFunctionalComponent(__VLS_63, new __VLS_63({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitLoading),
}));
const __VLS_65 = __VLS_64({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitLoading),
}, ...__VLS_functionalComponentArgsRest(__VLS_64));
let __VLS_67;
let __VLS_68;
let __VLS_69;
const __VLS_70 = {
    onClick: (__VLS_ctx.submitProgress)
};
__VLS_66.slots.default;
var __VLS_66;
var __VLS_62;
var __VLS_15;
var __VLS_11;
const __VLS_71 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_72 = __VLS_asFunctionalComponent(__VLS_71, new __VLS_71({
    ...{ class: "mt-16" },
}));
const __VLS_73 = __VLS_72({
    ...{ class: "mt-16" },
}, ...__VLS_functionalComponentArgsRest(__VLS_72));
__VLS_74.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_74.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_75 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_76 = __VLS_asFunctionalComponent(__VLS_75, new __VLS_75({
    data: (__VLS_ctx.progressList),
}));
const __VLS_77 = __VLS_76({
    data: (__VLS_ctx.progressList),
}, ...__VLS_functionalComponentArgsRest(__VLS_76));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.progressLoading) }, null, null);
__VLS_78.slots.default;
const __VLS_79 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_80 = __VLS_asFunctionalComponent(__VLS_79, new __VLS_79({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}));
const __VLS_81 = __VLS_80({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}, ...__VLS_functionalComponentArgsRest(__VLS_80));
const __VLS_83 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_84 = __VLS_asFunctionalComponent(__VLS_83, new __VLS_83({
    prop: "reportTitle",
    label: "标题",
    minWidth: "160",
}));
const __VLS_85 = __VLS_84({
    prop: "reportTitle",
    label: "标题",
    minWidth: "160",
}, ...__VLS_functionalComponentArgsRest(__VLS_84));
const __VLS_87 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_88 = __VLS_asFunctionalComponent(__VLS_87, new __VLS_87({
    prop: "progressPercent",
    label: "进度(%)",
    width: "110",
}));
const __VLS_89 = __VLS_88({
    prop: "progressPercent",
    label: "进度(%)",
    width: "110",
}, ...__VLS_functionalComponentArgsRest(__VLS_88));
const __VLS_91 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_92 = __VLS_asFunctionalComponent(__VLS_91, new __VLS_91({
    label: "审核状态",
    width: "130",
}));
const __VLS_93 = __VLS_92({
    label: "审核状态",
    width: "130",
}, ...__VLS_functionalComponentArgsRest(__VLS_92));
__VLS_94.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_94.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_95 = {}.ElTag;
    /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
    // @ts-ignore
    const __VLS_96 = __VLS_asFunctionalComponent(__VLS_95, new __VLS_95({
        type: (__VLS_ctx.getStatusTag(row.reviewStatus)),
    }));
    const __VLS_97 = __VLS_96({
        type: (__VLS_ctx.getStatusTag(row.reviewStatus)),
    }, ...__VLS_functionalComponentArgsRest(__VLS_96));
    __VLS_98.slots.default;
    (__VLS_ctx.getStatusLabel(row.reviewStatus));
    var __VLS_98;
}
var __VLS_94;
const __VLS_99 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_100 = __VLS_asFunctionalComponent(__VLS_99, new __VLS_99({
    prop: "reviewComment",
    label: "审核意见",
    minWidth: "180",
}));
const __VLS_101 = __VLS_100({
    prop: "reviewComment",
    label: "审核意见",
    minWidth: "180",
}, ...__VLS_functionalComponentArgsRest(__VLS_100));
const __VLS_103 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_104 = __VLS_asFunctionalComponent(__VLS_103, new __VLS_103({
    prop: "createdAt",
    label: "提交时间",
    minWidth: "160",
}));
const __VLS_105 = __VLS_104({
    prop: "createdAt",
    label: "提交时间",
    minWidth: "160",
}, ...__VLS_functionalComponentArgsRest(__VLS_104));
var __VLS_78;
var __VLS_74;
var __VLS_7;
const __VLS_107 = {}.ElTabPane;
/** @type {[typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, ]} */ ;
// @ts-ignore
const __VLS_108 = __VLS_asFunctionalComponent(__VLS_107, new __VLS_107({
    label: "变更申请",
    name: "change",
}));
const __VLS_109 = __VLS_108({
    label: "变更申请",
    name: "change",
}, ...__VLS_functionalComponentArgsRest(__VLS_108));
__VLS_110.slots.default;
const __VLS_111 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_112 = __VLS_asFunctionalComponent(__VLS_111, new __VLS_111({}));
const __VLS_113 = __VLS_112({}, ...__VLS_functionalComponentArgsRest(__VLS_112));
__VLS_114.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_114.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_115 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_116 = __VLS_asFunctionalComponent(__VLS_115, new __VLS_115({
    model: (__VLS_ctx.changeForm),
    labelWidth: "110px",
}));
const __VLS_117 = __VLS_116({
    model: (__VLS_ctx.changeForm),
    labelWidth: "110px",
}, ...__VLS_functionalComponentArgsRest(__VLS_116));
__VLS_118.slots.default;
const __VLS_119 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_120 = __VLS_asFunctionalComponent(__VLS_119, new __VLS_119({
    label: "项目",
}));
const __VLS_121 = __VLS_120({
    label: "项目",
}, ...__VLS_functionalComponentArgsRest(__VLS_120));
__VLS_122.slots.default;
const __VLS_123 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_124 = __VLS_asFunctionalComponent(__VLS_123, new __VLS_123({
    modelValue: (__VLS_ctx.changeForm.projectId),
    placeholder: "请选择项目",
}));
const __VLS_125 = __VLS_124({
    modelValue: (__VLS_ctx.changeForm.projectId),
    placeholder: "请选择项目",
}, ...__VLS_functionalComponentArgsRest(__VLS_124));
__VLS_126.slots.default;
for (const [item] of __VLS_getVForSourceType((__VLS_ctx.projectOptions))) {
    const __VLS_127 = {}.ElOption;
    /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
    // @ts-ignore
    const __VLS_128 = __VLS_asFunctionalComponent(__VLS_127, new __VLS_127({
        key: (item.id),
        label: (`${item.projectNo} - ${item.projectName}`),
        value: (item.id),
    }));
    const __VLS_129 = __VLS_128({
        key: (item.id),
        label: (`${item.projectNo} - ${item.projectName}`),
        value: (item.id),
    }, ...__VLS_functionalComponentArgsRest(__VLS_128));
}
var __VLS_126;
var __VLS_122;
const __VLS_131 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_132 = __VLS_asFunctionalComponent(__VLS_131, new __VLS_131({
    label: "变更类型",
}));
const __VLS_133 = __VLS_132({
    label: "变更类型",
}, ...__VLS_functionalComponentArgsRest(__VLS_132));
__VLS_134.slots.default;
const __VLS_135 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_136 = __VLS_asFunctionalComponent(__VLS_135, new __VLS_135({
    modelValue: (__VLS_ctx.changeForm.changeType),
    placeholder: "如：延期/成员调整",
}));
const __VLS_137 = __VLS_136({
    modelValue: (__VLS_ctx.changeForm.changeType),
    placeholder: "如：延期/成员调整",
}, ...__VLS_functionalComponentArgsRest(__VLS_136));
var __VLS_134;
const __VLS_139 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_140 = __VLS_asFunctionalComponent(__VLS_139, new __VLS_139({
    label: "变更原因",
}));
const __VLS_141 = __VLS_140({
    label: "变更原因",
}, ...__VLS_functionalComponentArgsRest(__VLS_140));
__VLS_142.slots.default;
const __VLS_143 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_144 = __VLS_asFunctionalComponent(__VLS_143, new __VLS_143({
    modelValue: (__VLS_ctx.changeForm.changeReason),
    type: "textarea",
    rows: (4),
}));
const __VLS_145 = __VLS_144({
    modelValue: (__VLS_ctx.changeForm.changeReason),
    type: "textarea",
    rows: (4),
}, ...__VLS_functionalComponentArgsRest(__VLS_144));
var __VLS_142;
const __VLS_147 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_148 = __VLS_asFunctionalComponent(__VLS_147, new __VLS_147({
    label: "变更前JSON",
}));
const __VLS_149 = __VLS_148({
    label: "变更前JSON",
}, ...__VLS_functionalComponentArgsRest(__VLS_148));
__VLS_150.slots.default;
const __VLS_151 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_152 = __VLS_asFunctionalComponent(__VLS_151, new __VLS_151({
    modelValue: (__VLS_ctx.changeForm.beforeJson),
    type: "textarea",
    rows: (3),
}));
const __VLS_153 = __VLS_152({
    modelValue: (__VLS_ctx.changeForm.beforeJson),
    type: "textarea",
    rows: (3),
}, ...__VLS_functionalComponentArgsRest(__VLS_152));
var __VLS_150;
const __VLS_155 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_156 = __VLS_asFunctionalComponent(__VLS_155, new __VLS_155({
    label: "变更后JSON",
}));
const __VLS_157 = __VLS_156({
    label: "变更后JSON",
}, ...__VLS_functionalComponentArgsRest(__VLS_156));
__VLS_158.slots.default;
const __VLS_159 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_160 = __VLS_asFunctionalComponent(__VLS_159, new __VLS_159({
    modelValue: (__VLS_ctx.changeForm.afterJson),
    type: "textarea",
    rows: (3),
}));
const __VLS_161 = __VLS_160({
    modelValue: (__VLS_ctx.changeForm.afterJson),
    type: "textarea",
    rows: (3),
}, ...__VLS_functionalComponentArgsRest(__VLS_160));
var __VLS_158;
const __VLS_163 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_164 = __VLS_asFunctionalComponent(__VLS_163, new __VLS_163({}));
const __VLS_165 = __VLS_164({}, ...__VLS_functionalComponentArgsRest(__VLS_164));
__VLS_166.slots.default;
const __VLS_167 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_168 = __VLS_asFunctionalComponent(__VLS_167, new __VLS_167({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitLoading),
}));
const __VLS_169 = __VLS_168({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitLoading),
}, ...__VLS_functionalComponentArgsRest(__VLS_168));
let __VLS_171;
let __VLS_172;
let __VLS_173;
const __VLS_174 = {
    onClick: (__VLS_ctx.submitChange)
};
__VLS_170.slots.default;
var __VLS_170;
var __VLS_166;
var __VLS_118;
var __VLS_114;
const __VLS_175 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_176 = __VLS_asFunctionalComponent(__VLS_175, new __VLS_175({
    ...{ class: "mt-16" },
}));
const __VLS_177 = __VLS_176({
    ...{ class: "mt-16" },
}, ...__VLS_functionalComponentArgsRest(__VLS_176));
__VLS_178.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_178.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_179 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_180 = __VLS_asFunctionalComponent(__VLS_179, new __VLS_179({
    data: (__VLS_ctx.changeList),
}));
const __VLS_181 = __VLS_180({
    data: (__VLS_ctx.changeList),
}, ...__VLS_functionalComponentArgsRest(__VLS_180));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.changeLoading) }, null, null);
__VLS_182.slots.default;
const __VLS_183 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_184 = __VLS_asFunctionalComponent(__VLS_183, new __VLS_183({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}));
const __VLS_185 = __VLS_184({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}, ...__VLS_functionalComponentArgsRest(__VLS_184));
const __VLS_187 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_188 = __VLS_asFunctionalComponent(__VLS_187, new __VLS_187({
    prop: "changeType",
    label: "类型",
    width: "120",
}));
const __VLS_189 = __VLS_188({
    prop: "changeType",
    label: "类型",
    width: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_188));
const __VLS_191 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_192 = __VLS_asFunctionalComponent(__VLS_191, new __VLS_191({
    prop: "changeReason",
    label: "原因",
    minWidth: "200",
    showOverflowTooltip: true,
}));
const __VLS_193 = __VLS_192({
    prop: "changeReason",
    label: "原因",
    minWidth: "200",
    showOverflowTooltip: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_192));
const __VLS_195 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_196 = __VLS_asFunctionalComponent(__VLS_195, new __VLS_195({
    label: "审核状态",
    width: "130",
}));
const __VLS_197 = __VLS_196({
    label: "审核状态",
    width: "130",
}, ...__VLS_functionalComponentArgsRest(__VLS_196));
__VLS_198.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_198.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_199 = {}.ElTag;
    /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
    // @ts-ignore
    const __VLS_200 = __VLS_asFunctionalComponent(__VLS_199, new __VLS_199({
        type: (__VLS_ctx.getStatusTag(row.reviewStatus)),
    }));
    const __VLS_201 = __VLS_200({
        type: (__VLS_ctx.getStatusTag(row.reviewStatus)),
    }, ...__VLS_functionalComponentArgsRest(__VLS_200));
    __VLS_202.slots.default;
    (__VLS_ctx.getStatusLabel(row.reviewStatus));
    var __VLS_202;
}
var __VLS_198;
const __VLS_203 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_204 = __VLS_asFunctionalComponent(__VLS_203, new __VLS_203({
    prop: "reviewComment",
    label: "审核意见",
    minWidth: "180",
}));
const __VLS_205 = __VLS_204({
    prop: "reviewComment",
    label: "审核意见",
    minWidth: "180",
}, ...__VLS_functionalComponentArgsRest(__VLS_204));
const __VLS_207 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_208 = __VLS_asFunctionalComponent(__VLS_207, new __VLS_207({
    prop: "createdAt",
    label: "提交时间",
    minWidth: "160",
}));
const __VLS_209 = __VLS_208({
    prop: "createdAt",
    label: "提交时间",
    minWidth: "160",
}, ...__VLS_functionalComponentArgsRest(__VLS_208));
var __VLS_182;
var __VLS_178;
var __VLS_110;
const __VLS_211 = {}.ElTabPane;
/** @type {[typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, ]} */ ;
// @ts-ignore
const __VLS_212 = __VLS_asFunctionalComponent(__VLS_211, new __VLS_211({
    label: "任务书",
    name: "taskBook",
}));
const __VLS_213 = __VLS_212({
    label: "任务书",
    name: "taskBook",
}, ...__VLS_functionalComponentArgsRest(__VLS_212));
__VLS_214.slots.default;
const __VLS_215 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_216 = __VLS_asFunctionalComponent(__VLS_215, new __VLS_215({}));
const __VLS_217 = __VLS_216({}, ...__VLS_functionalComponentArgsRest(__VLS_216));
__VLS_218.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_218.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_219 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_220 = __VLS_asFunctionalComponent(__VLS_219, new __VLS_219({
    model: (__VLS_ctx.taskBookForm),
    labelWidth: "110px",
}));
const __VLS_221 = __VLS_220({
    model: (__VLS_ctx.taskBookForm),
    labelWidth: "110px",
}, ...__VLS_functionalComponentArgsRest(__VLS_220));
__VLS_222.slots.default;
const __VLS_223 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_224 = __VLS_asFunctionalComponent(__VLS_223, new __VLS_223({
    label: "项目",
}));
const __VLS_225 = __VLS_224({
    label: "项目",
}, ...__VLS_functionalComponentArgsRest(__VLS_224));
__VLS_226.slots.default;
const __VLS_227 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_228 = __VLS_asFunctionalComponent(__VLS_227, new __VLS_227({
    modelValue: (__VLS_ctx.taskBookForm.projectId),
    placeholder: "请选择项目",
}));
const __VLS_229 = __VLS_228({
    modelValue: (__VLS_ctx.taskBookForm.projectId),
    placeholder: "请选择项目",
}, ...__VLS_functionalComponentArgsRest(__VLS_228));
__VLS_230.slots.default;
for (const [item] of __VLS_getVForSourceType((__VLS_ctx.projectOptions))) {
    const __VLS_231 = {}.ElOption;
    /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
    // @ts-ignore
    const __VLS_232 = __VLS_asFunctionalComponent(__VLS_231, new __VLS_231({
        key: (item.id),
        label: (`${item.projectNo} - ${item.projectName}`),
        value: (item.id),
    }));
    const __VLS_233 = __VLS_232({
        key: (item.id),
        label: (`${item.projectNo} - ${item.projectName}`),
        value: (item.id),
    }, ...__VLS_functionalComponentArgsRest(__VLS_232));
}
var __VLS_230;
var __VLS_226;
const __VLS_235 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_236 = __VLS_asFunctionalComponent(__VLS_235, new __VLS_235({
    label: "任务书标题",
}));
const __VLS_237 = __VLS_236({
    label: "任务书标题",
}, ...__VLS_functionalComponentArgsRest(__VLS_236));
__VLS_238.slots.default;
const __VLS_239 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_240 = __VLS_asFunctionalComponent(__VLS_239, new __VLS_239({
    modelValue: (__VLS_ctx.taskBookForm.taskTitle),
}));
const __VLS_241 = __VLS_240({
    modelValue: (__VLS_ctx.taskBookForm.taskTitle),
}, ...__VLS_functionalComponentArgsRest(__VLS_240));
var __VLS_238;
const __VLS_243 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_244 = __VLS_asFunctionalComponent(__VLS_243, new __VLS_243({
    label: "任务书内容",
}));
const __VLS_245 = __VLS_244({
    label: "任务书内容",
}, ...__VLS_functionalComponentArgsRest(__VLS_244));
__VLS_246.slots.default;
const __VLS_247 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_248 = __VLS_asFunctionalComponent(__VLS_247, new __VLS_247({
    modelValue: (__VLS_ctx.taskBookForm.taskContent),
    type: "textarea",
    rows: (4),
}));
const __VLS_249 = __VLS_248({
    modelValue: (__VLS_ctx.taskBookForm.taskContent),
    type: "textarea",
    rows: (4),
}, ...__VLS_functionalComponentArgsRest(__VLS_248));
var __VLS_246;
const __VLS_251 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_252 = __VLS_asFunctionalComponent(__VLS_251, new __VLS_251({
    label: "附件路径",
}));
const __VLS_253 = __VLS_252({
    label: "附件路径",
}, ...__VLS_functionalComponentArgsRest(__VLS_252));
__VLS_254.slots.default;
/** @type {[typeof AttachmentUpload, ]} */ ;
// @ts-ignore
const __VLS_255 = __VLS_asFunctionalComponent(AttachmentUpload, new AttachmentUpload({
    modelValue: (__VLS_ctx.taskBookForm.filePath),
    module: "task-book",
}));
const __VLS_256 = __VLS_255({
    modelValue: (__VLS_ctx.taskBookForm.filePath),
    module: "task-book",
}, ...__VLS_functionalComponentArgsRest(__VLS_255));
var __VLS_254;
const __VLS_258 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_259 = __VLS_asFunctionalComponent(__VLS_258, new __VLS_258({}));
const __VLS_260 = __VLS_259({}, ...__VLS_functionalComponentArgsRest(__VLS_259));
__VLS_261.slots.default;
const __VLS_262 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_263 = __VLS_asFunctionalComponent(__VLS_262, new __VLS_262({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitLoading),
}));
const __VLS_264 = __VLS_263({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitLoading),
}, ...__VLS_functionalComponentArgsRest(__VLS_263));
let __VLS_266;
let __VLS_267;
let __VLS_268;
const __VLS_269 = {
    onClick: (__VLS_ctx.submitTaskBook)
};
__VLS_265.slots.default;
var __VLS_265;
var __VLS_261;
var __VLS_222;
var __VLS_218;
const __VLS_270 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_271 = __VLS_asFunctionalComponent(__VLS_270, new __VLS_270({
    ...{ class: "mt-16" },
}));
const __VLS_272 = __VLS_271({
    ...{ class: "mt-16" },
}, ...__VLS_functionalComponentArgsRest(__VLS_271));
__VLS_273.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_273.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_274 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_275 = __VLS_asFunctionalComponent(__VLS_274, new __VLS_274({
    data: (__VLS_ctx.taskBookList),
}));
const __VLS_276 = __VLS_275({
    data: (__VLS_ctx.taskBookList),
}, ...__VLS_functionalComponentArgsRest(__VLS_275));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.taskBookLoading) }, null, null);
__VLS_277.slots.default;
const __VLS_278 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_279 = __VLS_asFunctionalComponent(__VLS_278, new __VLS_278({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}));
const __VLS_280 = __VLS_279({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}, ...__VLS_functionalComponentArgsRest(__VLS_279));
const __VLS_282 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_283 = __VLS_asFunctionalComponent(__VLS_282, new __VLS_282({
    prop: "taskTitle",
    label: "标题",
    minWidth: "170",
}));
const __VLS_284 = __VLS_283({
    prop: "taskTitle",
    label: "标题",
    minWidth: "170",
}, ...__VLS_functionalComponentArgsRest(__VLS_283));
const __VLS_286 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_287 = __VLS_asFunctionalComponent(__VLS_286, new __VLS_286({
    label: "审核状态",
    width: "130",
}));
const __VLS_288 = __VLS_287({
    label: "审核状态",
    width: "130",
}, ...__VLS_functionalComponentArgsRest(__VLS_287));
__VLS_289.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_289.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_290 = {}.ElTag;
    /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
    // @ts-ignore
    const __VLS_291 = __VLS_asFunctionalComponent(__VLS_290, new __VLS_290({
        type: (__VLS_ctx.getStatusTag(row.reviewStatus)),
    }));
    const __VLS_292 = __VLS_291({
        type: (__VLS_ctx.getStatusTag(row.reviewStatus)),
    }, ...__VLS_functionalComponentArgsRest(__VLS_291));
    __VLS_293.slots.default;
    (__VLS_ctx.getStatusLabel(row.reviewStatus));
    var __VLS_293;
}
var __VLS_289;
const __VLS_294 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_295 = __VLS_asFunctionalComponent(__VLS_294, new __VLS_294({
    prop: "reviewComment",
    label: "审核意见",
    minWidth: "180",
}));
const __VLS_296 = __VLS_295({
    prop: "reviewComment",
    label: "审核意见",
    minWidth: "180",
}, ...__VLS_functionalComponentArgsRest(__VLS_295));
const __VLS_298 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_299 = __VLS_asFunctionalComponent(__VLS_298, new __VLS_298({
    label: "附件",
    width: "100",
}));
const __VLS_300 = __VLS_299({
    label: "附件",
    width: "100",
}, ...__VLS_functionalComponentArgsRest(__VLS_299));
__VLS_301.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_301.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    if (row.filePath) {
        const __VLS_302 = {}.ElLink;
        /** @type {[typeof __VLS_components.ElLink, typeof __VLS_components.elLink, typeof __VLS_components.ElLink, typeof __VLS_components.elLink, ]} */ ;
        // @ts-ignore
        const __VLS_303 = __VLS_asFunctionalComponent(__VLS_302, new __VLS_302({
            href: (__VLS_ctx.resolveFileUrl(row.filePath)),
            target: "_blank",
            type: "primary",
        }));
        const __VLS_304 = __VLS_303({
            href: (__VLS_ctx.resolveFileUrl(row.filePath)),
            target: "_blank",
            type: "primary",
        }, ...__VLS_functionalComponentArgsRest(__VLS_303));
        __VLS_305.slots.default;
        var __VLS_305;
    }
    else {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    }
}
var __VLS_301;
const __VLS_306 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_307 = __VLS_asFunctionalComponent(__VLS_306, new __VLS_306({
    prop: "createdAt",
    label: "提交时间",
    minWidth: "160",
}));
const __VLS_308 = __VLS_307({
    prop: "createdAt",
    label: "提交时间",
    minWidth: "160",
}, ...__VLS_functionalComponentArgsRest(__VLS_307));
var __VLS_277;
var __VLS_273;
var __VLS_214;
const __VLS_310 = {}.ElTabPane;
/** @type {[typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, ]} */ ;
// @ts-ignore
const __VLS_311 = __VLS_asFunctionalComponent(__VLS_310, new __VLS_310({
    label: "通知消息",
    name: "message",
}));
const __VLS_312 = __VLS_311({
    label: "通知消息",
    name: "message",
}, ...__VLS_functionalComponentArgsRest(__VLS_311));
__VLS_313.slots.default;
const __VLS_314 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_315 = __VLS_asFunctionalComponent(__VLS_314, new __VLS_314({}));
const __VLS_316 = __VLS_315({}, ...__VLS_functionalComponentArgsRest(__VLS_315));
__VLS_317.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_317.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_318 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_319 = __VLS_asFunctionalComponent(__VLS_318, new __VLS_318({
    data: (__VLS_ctx.messageList),
}));
const __VLS_320 = __VLS_319({
    data: (__VLS_ctx.messageList),
}, ...__VLS_functionalComponentArgsRest(__VLS_319));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.messageLoading) }, null, null);
__VLS_321.slots.default;
{
    const { empty: __VLS_thisSlot } = __VLS_321.slots;
    const __VLS_322 = {}.ElEmpty;
    /** @type {[typeof __VLS_components.ElEmpty, typeof __VLS_components.elEmpty, ]} */ ;
    // @ts-ignore
    const __VLS_323 = __VLS_asFunctionalComponent(__VLS_322, new __VLS_322({
        image: (__VLS_ctx.emptyImage),
        description: "暂无消息",
    }));
    const __VLS_324 = __VLS_323({
        image: (__VLS_ctx.emptyImage),
        description: "暂无消息",
    }, ...__VLS_functionalComponentArgsRest(__VLS_323));
}
const __VLS_326 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_327 = __VLS_asFunctionalComponent(__VLS_326, new __VLS_326({
    prop: "createdAt",
    label: "时间",
    width: "170",
}));
const __VLS_328 = __VLS_327({
    prop: "createdAt",
    label: "时间",
    width: "170",
}, ...__VLS_functionalComponentArgsRest(__VLS_327));
const __VLS_330 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_331 = __VLS_asFunctionalComponent(__VLS_330, new __VLS_330({
    label: "类型",
    width: "140",
}));
const __VLS_332 = __VLS_331({
    label: "类型",
    width: "140",
}, ...__VLS_functionalComponentArgsRest(__VLS_331));
__VLS_333.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_333.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    (__VLS_ctx.labelMessageType(row.msgType));
}
var __VLS_333;
const __VLS_334 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_335 = __VLS_asFunctionalComponent(__VLS_334, new __VLS_334({
    prop: "content",
    label: "内容",
    minWidth: "320",
}));
const __VLS_336 = __VLS_335({
    prop: "content",
    label: "内容",
    minWidth: "320",
}, ...__VLS_functionalComponentArgsRest(__VLS_335));
const __VLS_338 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_339 = __VLS_asFunctionalComponent(__VLS_338, new __VLS_338({
    label: "状态",
    width: "100",
}));
const __VLS_340 = __VLS_339({
    label: "状态",
    width: "100",
}, ...__VLS_functionalComponentArgsRest(__VLS_339));
__VLS_341.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_341.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_342 = {}.ElTag;
    /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
    // @ts-ignore
    const __VLS_343 = __VLS_asFunctionalComponent(__VLS_342, new __VLS_342({
        type: (row.readFlag === 1 ? 'info' : 'danger'),
    }));
    const __VLS_344 = __VLS_343({
        type: (row.readFlag === 1 ? 'info' : 'danger'),
    }, ...__VLS_functionalComponentArgsRest(__VLS_343));
    __VLS_345.slots.default;
    (row.readFlag === 1 ? '已读' : '未读');
    var __VLS_345;
}
var __VLS_341;
const __VLS_346 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_347 = __VLS_asFunctionalComponent(__VLS_346, new __VLS_346({
    label: "操作",
    width: "90",
}));
const __VLS_348 = __VLS_347({
    label: "操作",
    width: "90",
}, ...__VLS_functionalComponentArgsRest(__VLS_347));
__VLS_349.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_349.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    if (row.readFlag === 0) {
        const __VLS_350 = {}.ElButton;
        /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
        // @ts-ignore
        const __VLS_351 = __VLS_asFunctionalComponent(__VLS_350, new __VLS_350({
            ...{ 'onClick': {} },
            link: true,
            type: "primary",
        }));
        const __VLS_352 = __VLS_351({
            ...{ 'onClick': {} },
            link: true,
            type: "primary",
        }, ...__VLS_functionalComponentArgsRest(__VLS_351));
        let __VLS_354;
        let __VLS_355;
        let __VLS_356;
        const __VLS_357 = {
            onClick: (...[$event]) => {
                if (!(row.readFlag === 0))
                    return;
                __VLS_ctx.markRead(row.id);
            }
        };
        __VLS_353.slots.default;
        var __VLS_353;
    }
}
var __VLS_349;
var __VLS_321;
var __VLS_317;
var __VLS_313;
var __VLS_3;
/** @type {__VLS_StyleScopedClasses['student-project-progress-page']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['mt-16']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['mt-16']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['mt-16']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            emptyImage: emptyImage,
            AttachmentUpload: AttachmentUpload,
            labelMessageType: labelMessageType,
            resolveFileUrl: resolveFileUrl,
            activeTab: activeTab,
            submitLoading: submitLoading,
            progressLoading: progressLoading,
            changeLoading: changeLoading,
            taskBookLoading: taskBookLoading,
            messageLoading: messageLoading,
            projectOptions: projectOptions,
            progressList: progressList,
            changeList: changeList,
            taskBookList: taskBookList,
            messageList: messageList,
            getStatusLabel: getStatusLabel,
            getStatusTag: getStatusTag,
            progressForm: progressForm,
            changeForm: changeForm,
            taskBookForm: taskBookForm,
            submitProgress: submitProgress,
            submitChange: submitChange,
            submitTaskBook: submitTaskBook,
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
