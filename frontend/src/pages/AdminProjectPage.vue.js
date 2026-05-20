import { computed, onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import { adminProjectAssignExpertApi, adminProjectDetailApi, adminProjectExportWordApi, adminProjectPageApi, adminProjectStatusApi } from '@/api/project';
import { pageAdminUsersApi } from '@/api/admin-user';
import { resolveFileUrl } from '@/utils/file';
const loading = ref(false);
const submitLoading = ref(false);
const total = ref(0);
const tableData = ref([]);
const teacherOptions = ref([]);
const statusLabelMap = {
    SUBMITTED: '已提交',
    UNDER_REVIEW: '审核中',
    APPROVED: '已通过',
    CLOSED: '已结题',
    TERMINATED: '已终止'
};
const statusRankMap = {
    SUBMITTED: 1,
    UNDER_REVIEW: 2,
    APPROVED: 3,
    CLOSED: 4,
    TERMINATED: 5
};
const statusTagMap = {
    SUBMITTED: 'primary',
    UNDER_REVIEW: 'warning',
    APPROVED: 'success',
    CLOSED: 'info',
    TERMINATED: 'danger'
};
const getStatusLabel = (statusCode) => statusLabelMap[statusCode];
const getStatusTag = (statusCode) => statusTagMap[statusCode];
const statusOptions = Object.entries(statusLabelMap).map(([value, label]) => ({
    value: value,
    label
}));
const query = reactive({
    page: 1,
    size: 10,
    keyword: '',
    statusCode: ''
});
const detailDialog = reactive({
    visible: false,
    data: null
});
const statusDialog = reactive({
    visible: false,
    projectId: 0,
    projectNo: '',
    currentStatus: 'SUBMITTED',
    targetStatus: '',
    remark: ''
});
const expertDialog = reactive({
    visible: false,
    projectId: 0,
    projectNo: '',
    expertUserId: undefined
});
const nextStatusOptions = computed(() => statusOptions.filter((item) => statusRankMap[item.value] > statusRankMap[statusDialog.currentStatus]));
const loadData = async () => {
    try {
        loading.value = true;
        const { data } = await adminProjectPageApi({
            page: query.page,
            size: query.size,
            keyword: query.keyword || undefined,
            statusCode: query.statusCode || undefined
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '加载失败');
            return;
        }
        tableData.value = data.data.list || [];
        total.value = data.data.total || 0;
    }
    catch (_error) {
        ElMessage.error('加载失败');
    }
    finally {
        loading.value = false;
    }
};
const loadTeacherOptions = async () => {
    try {
        const { data } = await pageAdminUsersApi({
            page: 1,
            size: 200,
            roleCode: 'teacher'
        });
        if (data.code === 200) {
            teacherOptions.value = data.data.list || [];
        }
    }
    catch (_error) {
        // ignore
    }
};
const onSearch = async () => {
    query.page = 1;
    await loadData();
};
const onReset = async () => {
    query.page = 1;
    query.size = 10;
    query.keyword = '';
    query.statusCode = '';
    await loadData();
};
const openDetail = async (id) => {
    try {
        const { data } = await adminProjectDetailApi(id);
        if (data.code !== 200) {
            ElMessage.error(data.message || '详情加载失败');
            return;
        }
        detailDialog.data = data.data;
        detailDialog.visible = true;
    }
    catch (_error) {
        ElMessage.error('详情加载失败');
    }
};
const openStatusDialog = (row) => {
    statusDialog.visible = true;
    statusDialog.projectId = row.id;
    statusDialog.projectNo = row.projectNo;
    statusDialog.currentStatus = row.statusCode;
    statusDialog.targetStatus = '';
    statusDialog.remark = '';
};
const submitStatus = async () => {
    if (!statusDialog.targetStatus) {
        ElMessage.error('请选择目标状态');
        return;
    }
    try {
        submitLoading.value = true;
        const { data } = await adminProjectStatusApi(statusDialog.projectId, {
            statusCode: statusDialog.targetStatus,
            remark: statusDialog.remark || undefined
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '状态变更失败');
            return;
        }
        ElMessage.success('状态变更成功');
        statusDialog.visible = false;
        await loadData();
    }
    catch (_error) {
        ElMessage.error('状态变更失败');
    }
    finally {
        submitLoading.value = false;
    }
};
const openExpertDialog = (row) => {
    expertDialog.visible = true;
    expertDialog.projectId = row.id;
    expertDialog.projectNo = row.projectNo;
    expertDialog.expertUserId = row.expertUserId;
};
const submitExpert = async () => {
    if (!expertDialog.expertUserId) {
        ElMessage.error('请选择专家');
        return;
    }
    try {
        submitLoading.value = true;
        const { data } = await adminProjectAssignExpertApi(expertDialog.projectId, {
            expertUserId: expertDialog.expertUserId
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '分配专家失败');
            return;
        }
        ElMessage.success('分配专家成功');
        expertDialog.visible = false;
        await loadData();
    }
    catch (_error) {
        ElMessage.error('分配专家失败');
    }
    finally {
        submitLoading.value = false;
    }
};
const exportWord = async (projectId) => {
    try {
        const response = await adminProjectExportWordApi(projectId);
        const blob = new Blob([response.data], {
            type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
        });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.download = `project-apply-${projectId}.docx`;
        link.click();
        URL.revokeObjectURL(url);
        ElMessage.success('导出成功');
    }
    catch (_error) {
        ElMessage.error('导出失败');
    }
};
onMounted(() => {
    void loadData();
    void loadTeacherOptions();
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "admin-project-page" },
});
const __VLS_0 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({}));
const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
__VLS_3.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_3.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_4 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_5 = __VLS_asFunctionalComponent(__VLS_4, new __VLS_4({
    inline: (true),
    model: (__VLS_ctx.query),
    ...{ class: "search-form" },
}));
const __VLS_6 = __VLS_5({
    inline: (true),
    model: (__VLS_ctx.query),
    ...{ class: "search-form" },
}, ...__VLS_functionalComponentArgsRest(__VLS_5));
__VLS_7.slots.default;
const __VLS_8 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_9 = __VLS_asFunctionalComponent(__VLS_8, new __VLS_8({
    label: "关键词",
}));
const __VLS_10 = __VLS_9({
    label: "关键词",
}, ...__VLS_functionalComponentArgsRest(__VLS_9));
__VLS_11.slots.default;
const __VLS_12 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_13 = __VLS_asFunctionalComponent(__VLS_12, new __VLS_12({
    ...{ 'onKeyup': {} },
    modelValue: (__VLS_ctx.query.keyword),
    placeholder: "项目名称/编号/学院",
    clearable: true,
}));
const __VLS_14 = __VLS_13({
    ...{ 'onKeyup': {} },
    modelValue: (__VLS_ctx.query.keyword),
    placeholder: "项目名称/编号/学院",
    clearable: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_13));
let __VLS_16;
let __VLS_17;
let __VLS_18;
const __VLS_19 = {
    onKeyup: (__VLS_ctx.onSearch)
};
var __VLS_15;
var __VLS_11;
const __VLS_20 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_21 = __VLS_asFunctionalComponent(__VLS_20, new __VLS_20({
    label: "状态",
}));
const __VLS_22 = __VLS_21({
    label: "状态",
}, ...__VLS_functionalComponentArgsRest(__VLS_21));
__VLS_23.slots.default;
const __VLS_24 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_25 = __VLS_asFunctionalComponent(__VLS_24, new __VLS_24({
    modelValue: (__VLS_ctx.query.statusCode),
    clearable: true,
    placeholder: "全部状态",
}));
const __VLS_26 = __VLS_25({
    modelValue: (__VLS_ctx.query.statusCode),
    clearable: true,
    placeholder: "全部状态",
}, ...__VLS_functionalComponentArgsRest(__VLS_25));
__VLS_27.slots.default;
for (const [item] of __VLS_getVForSourceType((__VLS_ctx.statusOptions))) {
    const __VLS_28 = {}.ElOption;
    /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
    // @ts-ignore
    const __VLS_29 = __VLS_asFunctionalComponent(__VLS_28, new __VLS_28({
        key: (item.value),
        label: (item.label),
        value: (item.value),
    }));
    const __VLS_30 = __VLS_29({
        key: (item.value),
        label: (item.label),
        value: (item.value),
    }, ...__VLS_functionalComponentArgsRest(__VLS_29));
}
var __VLS_27;
var __VLS_23;
const __VLS_32 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_33 = __VLS_asFunctionalComponent(__VLS_32, new __VLS_32({}));
const __VLS_34 = __VLS_33({}, ...__VLS_functionalComponentArgsRest(__VLS_33));
__VLS_35.slots.default;
const __VLS_36 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent(__VLS_36, new __VLS_36({
    ...{ 'onClick': {} },
    type: "primary",
}));
const __VLS_38 = __VLS_37({
    ...{ 'onClick': {} },
    type: "primary",
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
let __VLS_40;
let __VLS_41;
let __VLS_42;
const __VLS_43 = {
    onClick: (__VLS_ctx.onSearch)
};
__VLS_39.slots.default;
var __VLS_39;
const __VLS_44 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_45 = __VLS_asFunctionalComponent(__VLS_44, new __VLS_44({
    ...{ 'onClick': {} },
}));
const __VLS_46 = __VLS_45({
    ...{ 'onClick': {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_45));
let __VLS_48;
let __VLS_49;
let __VLS_50;
const __VLS_51 = {
    onClick: (__VLS_ctx.onReset)
};
__VLS_47.slots.default;
var __VLS_47;
var __VLS_35;
var __VLS_7;
const __VLS_52 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_53 = __VLS_asFunctionalComponent(__VLS_52, new __VLS_52({
    data: (__VLS_ctx.tableData),
}));
const __VLS_54 = __VLS_53({
    data: (__VLS_ctx.tableData),
}, ...__VLS_functionalComponentArgsRest(__VLS_53));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.loading) }, null, null);
__VLS_55.slots.default;
{
    const { empty: __VLS_thisSlot } = __VLS_55.slots;
    const __VLS_56 = {}.ElEmpty;
    /** @type {[typeof __VLS_components.ElEmpty, typeof __VLS_components.elEmpty, ]} */ ;
    // @ts-ignore
    const __VLS_57 = __VLS_asFunctionalComponent(__VLS_56, new __VLS_56({
        image: (__VLS_ctx.emptyImage),
        description: "暂无项目数据",
    }));
    const __VLS_58 = __VLS_57({
        image: (__VLS_ctx.emptyImage),
        description: "暂无项目数据",
    }, ...__VLS_functionalComponentArgsRest(__VLS_57));
}
const __VLS_60 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_61 = __VLS_asFunctionalComponent(__VLS_60, new __VLS_60({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "140",
}));
const __VLS_62 = __VLS_61({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "140",
}, ...__VLS_functionalComponentArgsRest(__VLS_61));
const __VLS_64 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_65 = __VLS_asFunctionalComponent(__VLS_64, new __VLS_64({
    prop: "projectName",
    label: "项目名称",
    minWidth: "180",
}));
const __VLS_66 = __VLS_65({
    prop: "projectName",
    label: "项目名称",
    minWidth: "180",
}, ...__VLS_functionalComponentArgsRest(__VLS_65));
const __VLS_68 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_69 = __VLS_asFunctionalComponent(__VLS_68, new __VLS_68({
    prop: "leaderUsername",
    label: "负责人",
    minWidth: "120",
}));
const __VLS_70 = __VLS_69({
    prop: "leaderUsername",
    label: "负责人",
    minWidth: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_69));
const __VLS_72 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_73 = __VLS_asFunctionalComponent(__VLS_72, new __VLS_72({
    prop: "expertUsername",
    label: "专家",
    minWidth: "120",
}));
const __VLS_74 = __VLS_73({
    prop: "expertUsername",
    label: "专家",
    minWidth: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_73));
const __VLS_76 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_77 = __VLS_asFunctionalComponent(__VLS_76, new __VLS_76({
    label: "状态",
    width: "140",
}));
const __VLS_78 = __VLS_77({
    label: "状态",
    width: "140",
}, ...__VLS_functionalComponentArgsRest(__VLS_77));
__VLS_79.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_79.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_80 = {}.ElTag;
    /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
    // @ts-ignore
    const __VLS_81 = __VLS_asFunctionalComponent(__VLS_80, new __VLS_80({
        type: (__VLS_ctx.getStatusTag(row.statusCode)),
    }));
    const __VLS_82 = __VLS_81({
        type: (__VLS_ctx.getStatusTag(row.statusCode)),
    }, ...__VLS_functionalComponentArgsRest(__VLS_81));
    __VLS_83.slots.default;
    (__VLS_ctx.getStatusLabel(row.statusCode));
    var __VLS_83;
}
var __VLS_79;
const __VLS_84 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_85 = __VLS_asFunctionalComponent(__VLS_84, new __VLS_84({
    prop: "updatedAt",
    label: "更新时间",
    minWidth: "170",
}));
const __VLS_86 = __VLS_85({
    prop: "updatedAt",
    label: "更新时间",
    minWidth: "170",
}, ...__VLS_functionalComponentArgsRest(__VLS_85));
const __VLS_88 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_89 = __VLS_asFunctionalComponent(__VLS_88, new __VLS_88({
    label: "操作",
    width: "320",
    fixed: "right",
}));
const __VLS_90 = __VLS_89({
    label: "操作",
    width: "320",
    fixed: "right",
}, ...__VLS_functionalComponentArgsRest(__VLS_89));
__VLS_91.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_91.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_92 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_93 = __VLS_asFunctionalComponent(__VLS_92, new __VLS_92({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }));
    const __VLS_94 = __VLS_93({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_93));
    let __VLS_96;
    let __VLS_97;
    let __VLS_98;
    const __VLS_99 = {
        onClick: (...[$event]) => {
            __VLS_ctx.openDetail(row.id);
        }
    };
    __VLS_95.slots.default;
    var __VLS_95;
    const __VLS_100 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_101 = __VLS_asFunctionalComponent(__VLS_100, new __VLS_100({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }));
    const __VLS_102 = __VLS_101({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_101));
    let __VLS_104;
    let __VLS_105;
    let __VLS_106;
    const __VLS_107 = {
        onClick: (...[$event]) => {
            __VLS_ctx.exportWord(row.id);
        }
    };
    __VLS_103.slots.default;
    var __VLS_103;
    const __VLS_108 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_109 = __VLS_asFunctionalComponent(__VLS_108, new __VLS_108({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }));
    const __VLS_110 = __VLS_109({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_109));
    let __VLS_112;
    let __VLS_113;
    let __VLS_114;
    const __VLS_115 = {
        onClick: (...[$event]) => {
            __VLS_ctx.openStatusDialog(row);
        }
    };
    __VLS_111.slots.default;
    var __VLS_111;
    const __VLS_116 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_117 = __VLS_asFunctionalComponent(__VLS_116, new __VLS_116({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }));
    const __VLS_118 = __VLS_117({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_117));
    let __VLS_120;
    let __VLS_121;
    let __VLS_122;
    const __VLS_123 = {
        onClick: (...[$event]) => {
            __VLS_ctx.openExpertDialog(row);
        }
    };
    __VLS_119.slots.default;
    var __VLS_119;
}
var __VLS_91;
var __VLS_55;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "pager" },
});
const __VLS_124 = {}.ElPagination;
/** @type {[typeof __VLS_components.ElPagination, typeof __VLS_components.elPagination, ]} */ ;
// @ts-ignore
const __VLS_125 = __VLS_asFunctionalComponent(__VLS_124, new __VLS_124({
    ...{ 'onSizeChange': {} },
    ...{ 'onCurrentChange': {} },
    currentPage: (__VLS_ctx.query.page),
    pageSize: (__VLS_ctx.query.size),
    total: (__VLS_ctx.total),
    layout: "total, sizes, prev, pager, next, jumper",
    pageSizes: ([10, 20, 50]),
}));
const __VLS_126 = __VLS_125({
    ...{ 'onSizeChange': {} },
    ...{ 'onCurrentChange': {} },
    currentPage: (__VLS_ctx.query.page),
    pageSize: (__VLS_ctx.query.size),
    total: (__VLS_ctx.total),
    layout: "total, sizes, prev, pager, next, jumper",
    pageSizes: ([10, 20, 50]),
}, ...__VLS_functionalComponentArgsRest(__VLS_125));
let __VLS_128;
let __VLS_129;
let __VLS_130;
const __VLS_131 = {
    onSizeChange: (__VLS_ctx.loadData)
};
const __VLS_132 = {
    onCurrentChange: (__VLS_ctx.loadData)
};
var __VLS_127;
var __VLS_3;
const __VLS_133 = {}.ElDialog;
/** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
// @ts-ignore
const __VLS_134 = __VLS_asFunctionalComponent(__VLS_133, new __VLS_133({
    modelValue: (__VLS_ctx.detailDialog.visible),
    title: "项目详情",
    width: "900px",
}));
const __VLS_135 = __VLS_134({
    modelValue: (__VLS_ctx.detailDialog.visible),
    title: "项目详情",
    width: "900px",
}, ...__VLS_functionalComponentArgsRest(__VLS_134));
__VLS_136.slots.default;
if (__VLS_ctx.detailDialog.data) {
    const __VLS_137 = {}.ElDescriptions;
    /** @type {[typeof __VLS_components.ElDescriptions, typeof __VLS_components.elDescriptions, typeof __VLS_components.ElDescriptions, typeof __VLS_components.elDescriptions, ]} */ ;
    // @ts-ignore
    const __VLS_138 = __VLS_asFunctionalComponent(__VLS_137, new __VLS_137({
        column: (2),
        border: true,
    }));
    const __VLS_139 = __VLS_138({
        column: (2),
        border: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_138));
    __VLS_140.slots.default;
    const __VLS_141 = {}.ElDescriptionsItem;
    /** @type {[typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, ]} */ ;
    // @ts-ignore
    const __VLS_142 = __VLS_asFunctionalComponent(__VLS_141, new __VLS_141({
        label: "项目编号",
    }));
    const __VLS_143 = __VLS_142({
        label: "项目编号",
    }, ...__VLS_functionalComponentArgsRest(__VLS_142));
    __VLS_144.slots.default;
    (__VLS_ctx.detailDialog.data.project.projectNo);
    var __VLS_144;
    const __VLS_145 = {}.ElDescriptionsItem;
    /** @type {[typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, ]} */ ;
    // @ts-ignore
    const __VLS_146 = __VLS_asFunctionalComponent(__VLS_145, new __VLS_145({
        label: "项目名称",
    }));
    const __VLS_147 = __VLS_146({
        label: "项目名称",
    }, ...__VLS_functionalComponentArgsRest(__VLS_146));
    __VLS_148.slots.default;
    (__VLS_ctx.detailDialog.data.project.projectName);
    var __VLS_148;
    const __VLS_149 = {}.ElDescriptionsItem;
    /** @type {[typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, ]} */ ;
    // @ts-ignore
    const __VLS_150 = __VLS_asFunctionalComponent(__VLS_149, new __VLS_149({
        label: "负责人",
    }));
    const __VLS_151 = __VLS_150({
        label: "负责人",
    }, ...__VLS_functionalComponentArgsRest(__VLS_150));
    __VLS_152.slots.default;
    (__VLS_ctx.detailDialog.data.project.leaderUsername);
    var __VLS_152;
    const __VLS_153 = {}.ElDescriptionsItem;
    /** @type {[typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, ]} */ ;
    // @ts-ignore
    const __VLS_154 = __VLS_asFunctionalComponent(__VLS_153, new __VLS_153({
        label: "专家",
    }));
    const __VLS_155 = __VLS_154({
        label: "专家",
    }, ...__VLS_functionalComponentArgsRest(__VLS_154));
    __VLS_156.slots.default;
    (__VLS_ctx.detailDialog.data.project.expertUsername || '-');
    var __VLS_156;
    const __VLS_157 = {}.ElDescriptionsItem;
    /** @type {[typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, ]} */ ;
    // @ts-ignore
    const __VLS_158 = __VLS_asFunctionalComponent(__VLS_157, new __VLS_157({
        label: "状态",
    }));
    const __VLS_159 = __VLS_158({
        label: "状态",
    }, ...__VLS_functionalComponentArgsRest(__VLS_158));
    __VLS_160.slots.default;
    const __VLS_161 = {}.ElTag;
    /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
    // @ts-ignore
    const __VLS_162 = __VLS_asFunctionalComponent(__VLS_161, new __VLS_161({
        type: (__VLS_ctx.getStatusTag(__VLS_ctx.detailDialog.data.project.statusCode)),
    }));
    const __VLS_163 = __VLS_162({
        type: (__VLS_ctx.getStatusTag(__VLS_ctx.detailDialog.data.project.statusCode)),
    }, ...__VLS_functionalComponentArgsRest(__VLS_162));
    __VLS_164.slots.default;
    (__VLS_ctx.getStatusLabel(__VLS_ctx.detailDialog.data.project.statusCode));
    var __VLS_164;
    var __VLS_160;
    const __VLS_165 = {}.ElDescriptionsItem;
    /** @type {[typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, ]} */ ;
    // @ts-ignore
    const __VLS_166 = __VLS_asFunctionalComponent(__VLS_165, new __VLS_165({
        label: "学院",
    }));
    const __VLS_167 = __VLS_166({
        label: "学院",
    }, ...__VLS_functionalComponentArgsRest(__VLS_166));
    __VLS_168.slots.default;
    (__VLS_ctx.detailDialog.data.project.collegeName);
    var __VLS_168;
    const __VLS_169 = {}.ElDescriptionsItem;
    /** @type {[typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, typeof __VLS_components.ElDescriptionsItem, typeof __VLS_components.elDescriptionsItem, ]} */ ;
    // @ts-ignore
    const __VLS_170 = __VLS_asFunctionalComponent(__VLS_169, new __VLS_169({
        label: "项目附件",
    }));
    const __VLS_171 = __VLS_170({
        label: "项目附件",
    }, ...__VLS_functionalComponentArgsRest(__VLS_170));
    __VLS_172.slots.default;
    if (__VLS_ctx.detailDialog.data.filePath) {
        const __VLS_173 = {}.ElLink;
        /** @type {[typeof __VLS_components.ElLink, typeof __VLS_components.elLink, typeof __VLS_components.ElLink, typeof __VLS_components.elLink, ]} */ ;
        // @ts-ignore
        const __VLS_174 = __VLS_asFunctionalComponent(__VLS_173, new __VLS_173({
            type: "primary",
            href: (__VLS_ctx.resolveFileUrl(__VLS_ctx.detailDialog.data.filePath)),
            target: "_blank",
        }));
        const __VLS_175 = __VLS_174({
            type: "primary",
            href: (__VLS_ctx.resolveFileUrl(__VLS_ctx.detailDialog.data.filePath)),
            target: "_blank",
        }, ...__VLS_functionalComponentArgsRest(__VLS_174));
        __VLS_176.slots.default;
        var __VLS_176;
    }
    else {
        __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
    }
    var __VLS_172;
    var __VLS_140;
    const __VLS_177 = {}.ElDivider;
    /** @type {[typeof __VLS_components.ElDivider, typeof __VLS_components.elDivider, ]} */ ;
    // @ts-ignore
    const __VLS_178 = __VLS_asFunctionalComponent(__VLS_177, new __VLS_177({}));
    const __VLS_179 = __VLS_178({}, ...__VLS_functionalComponentArgsRest(__VLS_178));
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h4, __VLS_intrinsicElements.h4)({
        ...{ class: "module-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "text-secondary content-block" },
    });
    (__VLS_ctx.detailDialog.data.applyContent || '-');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h4, __VLS_intrinsicElements.h4)({
        ...{ class: "module-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "text-secondary content-block" },
    });
    (__VLS_ctx.detailDialog.data.innovationPoint || '-');
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h4, __VLS_intrinsicElements.h4)({
        ...{ class: "module-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.p, __VLS_intrinsicElements.p)({
        ...{ class: "text-secondary content-block" },
    });
    (__VLS_ctx.detailDialog.data.expectedResult || '-');
    const __VLS_181 = {}.ElDivider;
    /** @type {[typeof __VLS_components.ElDivider, typeof __VLS_components.elDivider, ]} */ ;
    // @ts-ignore
    const __VLS_182 = __VLS_asFunctionalComponent(__VLS_181, new __VLS_181({}));
    const __VLS_183 = __VLS_182({}, ...__VLS_functionalComponentArgsRest(__VLS_182));
    __VLS_asFunctionalElement(__VLS_intrinsicElements.h4, __VLS_intrinsicElements.h4)({
        ...{ class: "module-title" },
    });
    const __VLS_185 = {}.ElTable;
    /** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
    // @ts-ignore
    const __VLS_186 = __VLS_asFunctionalComponent(__VLS_185, new __VLS_185({
        data: (__VLS_ctx.detailDialog.data.statusLogs),
        size: "small",
    }));
    const __VLS_187 = __VLS_186({
        data: (__VLS_ctx.detailDialog.data.statusLogs),
        size: "small",
    }, ...__VLS_functionalComponentArgsRest(__VLS_186));
    __VLS_188.slots.default;
    const __VLS_189 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_190 = __VLS_asFunctionalComponent(__VLS_189, new __VLS_189({
        prop: "createdAt",
        label: "时间",
        minWidth: "160",
    }));
    const __VLS_191 = __VLS_190({
        prop: "createdAt",
        label: "时间",
        minWidth: "160",
    }, ...__VLS_functionalComponentArgsRest(__VLS_190));
    const __VLS_193 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_194 = __VLS_asFunctionalComponent(__VLS_193, new __VLS_193({
        label: "变更",
        minWidth: "180",
    }));
    const __VLS_195 = __VLS_194({
        label: "变更",
        minWidth: "180",
    }, ...__VLS_functionalComponentArgsRest(__VLS_194));
    __VLS_196.slots.default;
    {
        const { default: __VLS_thisSlot } = __VLS_196.slots;
        const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
        (row.fromStatus ? __VLS_ctx.getStatusLabel(row.fromStatus) : '初始');
        (__VLS_ctx.getStatusLabel(row.toStatus));
    }
    var __VLS_196;
    const __VLS_197 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_198 = __VLS_asFunctionalComponent(__VLS_197, new __VLS_197({
        prop: "operatorUsername",
        label: "操作人",
        minWidth: "120",
    }));
    const __VLS_199 = __VLS_198({
        prop: "operatorUsername",
        label: "操作人",
        minWidth: "120",
    }, ...__VLS_functionalComponentArgsRest(__VLS_198));
    const __VLS_201 = {}.ElTableColumn;
    /** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
    // @ts-ignore
    const __VLS_202 = __VLS_asFunctionalComponent(__VLS_201, new __VLS_201({
        prop: "remark",
        label: "备注",
        minWidth: "220",
    }));
    const __VLS_203 = __VLS_202({
        prop: "remark",
        label: "备注",
        minWidth: "220",
    }, ...__VLS_functionalComponentArgsRest(__VLS_202));
    var __VLS_188;
}
{
    const { footer: __VLS_thisSlot } = __VLS_136.slots;
    const __VLS_205 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_206 = __VLS_asFunctionalComponent(__VLS_205, new __VLS_205({
        ...{ 'onClick': {} },
        type: "primary",
        plain: true,
    }));
    const __VLS_207 = __VLS_206({
        ...{ 'onClick': {} },
        type: "primary",
        plain: true,
    }, ...__VLS_functionalComponentArgsRest(__VLS_206));
    let __VLS_209;
    let __VLS_210;
    let __VLS_211;
    const __VLS_212 = {
        onClick: (...[$event]) => {
            __VLS_ctx.detailDialog.data && __VLS_ctx.exportWord(__VLS_ctx.detailDialog.data.project.id);
        }
    };
    __VLS_208.slots.default;
    var __VLS_208;
    const __VLS_213 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_214 = __VLS_asFunctionalComponent(__VLS_213, new __VLS_213({
        ...{ 'onClick': {} },
    }));
    const __VLS_215 = __VLS_214({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_214));
    let __VLS_217;
    let __VLS_218;
    let __VLS_219;
    const __VLS_220 = {
        onClick: (...[$event]) => {
            __VLS_ctx.detailDialog.visible = false;
        }
    };
    __VLS_216.slots.default;
    var __VLS_216;
}
var __VLS_136;
const __VLS_221 = {}.ElDialog;
/** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
// @ts-ignore
const __VLS_222 = __VLS_asFunctionalComponent(__VLS_221, new __VLS_221({
    modelValue: (__VLS_ctx.statusDialog.visible),
    title: "状态变更",
    width: "440px",
}));
const __VLS_223 = __VLS_222({
    modelValue: (__VLS_ctx.statusDialog.visible),
    title: "状态变更",
    width: "440px",
}, ...__VLS_functionalComponentArgsRest(__VLS_222));
__VLS_224.slots.default;
const __VLS_225 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_226 = __VLS_asFunctionalComponent(__VLS_225, new __VLS_225({
    labelWidth: "100px",
}));
const __VLS_227 = __VLS_226({
    labelWidth: "100px",
}, ...__VLS_functionalComponentArgsRest(__VLS_226));
__VLS_228.slots.default;
const __VLS_229 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_230 = __VLS_asFunctionalComponent(__VLS_229, new __VLS_229({
    label: "项目编号",
}));
const __VLS_231 = __VLS_230({
    label: "项目编号",
}, ...__VLS_functionalComponentArgsRest(__VLS_230));
__VLS_232.slots.default;
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
(__VLS_ctx.statusDialog.projectNo);
var __VLS_232;
const __VLS_233 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_234 = __VLS_asFunctionalComponent(__VLS_233, new __VLS_233({
    label: "当前状态",
}));
const __VLS_235 = __VLS_234({
    label: "当前状态",
}, ...__VLS_functionalComponentArgsRest(__VLS_234));
__VLS_236.slots.default;
const __VLS_237 = {}.ElTag;
/** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
// @ts-ignore
const __VLS_238 = __VLS_asFunctionalComponent(__VLS_237, new __VLS_237({
    type: (__VLS_ctx.getStatusTag(__VLS_ctx.statusDialog.currentStatus)),
}));
const __VLS_239 = __VLS_238({
    type: (__VLS_ctx.getStatusTag(__VLS_ctx.statusDialog.currentStatus)),
}, ...__VLS_functionalComponentArgsRest(__VLS_238));
__VLS_240.slots.default;
(__VLS_ctx.getStatusLabel(__VLS_ctx.statusDialog.currentStatus));
var __VLS_240;
var __VLS_236;
const __VLS_241 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_242 = __VLS_asFunctionalComponent(__VLS_241, new __VLS_241({
    label: "目标状态",
}));
const __VLS_243 = __VLS_242({
    label: "目标状态",
}, ...__VLS_functionalComponentArgsRest(__VLS_242));
__VLS_244.slots.default;
const __VLS_245 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_246 = __VLS_asFunctionalComponent(__VLS_245, new __VLS_245({
    modelValue: (__VLS_ctx.statusDialog.targetStatus),
    placeholder: "请选择",
}));
const __VLS_247 = __VLS_246({
    modelValue: (__VLS_ctx.statusDialog.targetStatus),
    placeholder: "请选择",
}, ...__VLS_functionalComponentArgsRest(__VLS_246));
__VLS_248.slots.default;
for (const [item] of __VLS_getVForSourceType((__VLS_ctx.nextStatusOptions))) {
    const __VLS_249 = {}.ElOption;
    /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
    // @ts-ignore
    const __VLS_250 = __VLS_asFunctionalComponent(__VLS_249, new __VLS_249({
        key: (item.value),
        label: (item.label),
        value: (item.value),
    }));
    const __VLS_251 = __VLS_250({
        key: (item.value),
        label: (item.label),
        value: (item.value),
    }, ...__VLS_functionalComponentArgsRest(__VLS_250));
}
var __VLS_248;
var __VLS_244;
const __VLS_253 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_254 = __VLS_asFunctionalComponent(__VLS_253, new __VLS_253({
    label: "备注",
}));
const __VLS_255 = __VLS_254({
    label: "备注",
}, ...__VLS_functionalComponentArgsRest(__VLS_254));
__VLS_256.slots.default;
const __VLS_257 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_258 = __VLS_asFunctionalComponent(__VLS_257, new __VLS_257({
    modelValue: (__VLS_ctx.statusDialog.remark),
    type: "textarea",
    rows: (3),
}));
const __VLS_259 = __VLS_258({
    modelValue: (__VLS_ctx.statusDialog.remark),
    type: "textarea",
    rows: (3),
}, ...__VLS_functionalComponentArgsRest(__VLS_258));
var __VLS_256;
var __VLS_228;
{
    const { footer: __VLS_thisSlot } = __VLS_224.slots;
    const __VLS_261 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_262 = __VLS_asFunctionalComponent(__VLS_261, new __VLS_261({
        ...{ 'onClick': {} },
    }));
    const __VLS_263 = __VLS_262({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_262));
    let __VLS_265;
    let __VLS_266;
    let __VLS_267;
    const __VLS_268 = {
        onClick: (...[$event]) => {
            __VLS_ctx.statusDialog.visible = false;
        }
    };
    __VLS_264.slots.default;
    var __VLS_264;
    const __VLS_269 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_270 = __VLS_asFunctionalComponent(__VLS_269, new __VLS_269({
        ...{ 'onClick': {} },
        type: "primary",
        loading: (__VLS_ctx.submitLoading),
    }));
    const __VLS_271 = __VLS_270({
        ...{ 'onClick': {} },
        type: "primary",
        loading: (__VLS_ctx.submitLoading),
    }, ...__VLS_functionalComponentArgsRest(__VLS_270));
    let __VLS_273;
    let __VLS_274;
    let __VLS_275;
    const __VLS_276 = {
        onClick: (__VLS_ctx.submitStatus)
    };
    __VLS_272.slots.default;
    var __VLS_272;
}
var __VLS_224;
const __VLS_277 = {}.ElDialog;
/** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
// @ts-ignore
const __VLS_278 = __VLS_asFunctionalComponent(__VLS_277, new __VLS_277({
    modelValue: (__VLS_ctx.expertDialog.visible),
    title: "分配专家",
    width: "420px",
}));
const __VLS_279 = __VLS_278({
    modelValue: (__VLS_ctx.expertDialog.visible),
    title: "分配专家",
    width: "420px",
}, ...__VLS_functionalComponentArgsRest(__VLS_278));
__VLS_280.slots.default;
const __VLS_281 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_282 = __VLS_asFunctionalComponent(__VLS_281, new __VLS_281({
    labelWidth: "100px",
}));
const __VLS_283 = __VLS_282({
    labelWidth: "100px",
}, ...__VLS_functionalComponentArgsRest(__VLS_282));
__VLS_284.slots.default;
const __VLS_285 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_286 = __VLS_asFunctionalComponent(__VLS_285, new __VLS_285({
    label: "项目编号",
}));
const __VLS_287 = __VLS_286({
    label: "项目编号",
}, ...__VLS_functionalComponentArgsRest(__VLS_286));
__VLS_288.slots.default;
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
(__VLS_ctx.expertDialog.projectNo);
var __VLS_288;
const __VLS_289 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_290 = __VLS_asFunctionalComponent(__VLS_289, new __VLS_289({
    label: "专家用户",
}));
const __VLS_291 = __VLS_290({
    label: "专家用户",
}, ...__VLS_functionalComponentArgsRest(__VLS_290));
__VLS_292.slots.default;
const __VLS_293 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_294 = __VLS_asFunctionalComponent(__VLS_293, new __VLS_293({
    modelValue: (__VLS_ctx.expertDialog.expertUserId),
    filterable: true,
    placeholder: "请选择教师",
}));
const __VLS_295 = __VLS_294({
    modelValue: (__VLS_ctx.expertDialog.expertUserId),
    filterable: true,
    placeholder: "请选择教师",
}, ...__VLS_functionalComponentArgsRest(__VLS_294));
__VLS_296.slots.default;
for (const [item] of __VLS_getVForSourceType((__VLS_ctx.teacherOptions))) {
    const __VLS_297 = {}.ElOption;
    /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
    // @ts-ignore
    const __VLS_298 = __VLS_asFunctionalComponent(__VLS_297, new __VLS_297({
        key: (item.id),
        label: (item.realName ? `${item.username}(${item.realName})` : item.username),
        value: (item.id),
    }));
    const __VLS_299 = __VLS_298({
        key: (item.id),
        label: (item.realName ? `${item.username}(${item.realName})` : item.username),
        value: (item.id),
    }, ...__VLS_functionalComponentArgsRest(__VLS_298));
}
var __VLS_296;
var __VLS_292;
var __VLS_284;
{
    const { footer: __VLS_thisSlot } = __VLS_280.slots;
    const __VLS_301 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_302 = __VLS_asFunctionalComponent(__VLS_301, new __VLS_301({
        ...{ 'onClick': {} },
    }));
    const __VLS_303 = __VLS_302({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_302));
    let __VLS_305;
    let __VLS_306;
    let __VLS_307;
    const __VLS_308 = {
        onClick: (...[$event]) => {
            __VLS_ctx.expertDialog.visible = false;
        }
    };
    __VLS_304.slots.default;
    var __VLS_304;
    const __VLS_309 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_310 = __VLS_asFunctionalComponent(__VLS_309, new __VLS_309({
        ...{ 'onClick': {} },
        type: "primary",
        loading: (__VLS_ctx.submitLoading),
    }));
    const __VLS_311 = __VLS_310({
        ...{ 'onClick': {} },
        type: "primary",
        loading: (__VLS_ctx.submitLoading),
    }, ...__VLS_functionalComponentArgsRest(__VLS_310));
    let __VLS_313;
    let __VLS_314;
    let __VLS_315;
    const __VLS_316 = {
        onClick: (__VLS_ctx.submitExpert)
    };
    __VLS_312.slots.default;
    var __VLS_312;
}
var __VLS_280;
/** @type {__VLS_StyleScopedClasses['admin-project-page']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['search-form']} */ ;
/** @type {__VLS_StyleScopedClasses['pager']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['text-secondary']} */ ;
/** @type {__VLS_StyleScopedClasses['content-block']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['text-secondary']} */ ;
/** @type {__VLS_StyleScopedClasses['content-block']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['text-secondary']} */ ;
/** @type {__VLS_StyleScopedClasses['content-block']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            emptyImage: emptyImage,
            resolveFileUrl: resolveFileUrl,
            loading: loading,
            submitLoading: submitLoading,
            total: total,
            tableData: tableData,
            teacherOptions: teacherOptions,
            getStatusLabel: getStatusLabel,
            getStatusTag: getStatusTag,
            statusOptions: statusOptions,
            query: query,
            detailDialog: detailDialog,
            statusDialog: statusDialog,
            expertDialog: expertDialog,
            nextStatusOptions: nextStatusOptions,
            loadData: loadData,
            onSearch: onSearch,
            onReset: onReset,
            openDetail: openDetail,
            openStatusDialog: openStatusDialog,
            submitStatus: submitStatus,
            openExpertDialog: openExpertDialog,
            submitExpert: submitExpert,
            exportWord: exportWord,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
