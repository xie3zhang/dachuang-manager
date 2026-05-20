import { computed, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import { createWorkflowConfigApi, deleteWorkflowConfigApi, pageWorkflowConfigApi, updateWorkflowConfigApi } from '@/api/workflow';
const tableLoading = ref(false);
const submitLoading = ref(false);
const formDialogVisible = ref(false);
const formMode = ref('create');
const editingId = ref(null);
const tableData = ref([]);
const formRef = ref();
const nodeNameMap = {
    PROJECT_APPLY: '项目申报窗口',
    PROGRESS_REPORT: '进度报告窗口',
    PROJECT_CHANGE: '变更申请窗口',
    TEACHER_REVIEW: '教师评审窗口',
    GUIDANCE_LOG: '指导日志窗口',
    CLOSURE_SUBMIT: '结题与成果窗口',
    TASK_BOOK_SUBMIT: '任务书提交窗口'
};
const query = reactive({
    nodeCode: '',
    nodeName: '',
    enabled: undefined
});
const form = reactive({
    nodeCode: '',
    nodeName: '',
    enabled: 1,
    startTime: '',
    endTime: '',
    ruleJson: '{}'
});
const timeRange = ref([]);
const enabledSwitch = computed({
    get: () => form.enabled === 1,
    set: (value) => {
        form.enabled = value ? 1 : 0;
    }
});
const rules = {
    nodeCode: [{ required: true, message: '请输入节点编码', trigger: 'blur' }],
    nodeName: [{ required: true, message: '请输入节点名称', trigger: 'blur' }],
    timeRange: [
        {
            validator: (_rule, _value, callback) => {
                if (!Array.isArray(timeRange.value) || timeRange.value.length !== 2) {
                    callback(new Error('请选择时间窗口'));
                    return;
                }
                callback();
            },
            trigger: 'change'
        }
    ]
};
const loadTableData = async () => {
    try {
        tableLoading.value = true;
        const { data } = await pageWorkflowConfigApi({
            page: 1,
            size: 100,
            nodeCode: query.nodeCode.trim() || undefined,
            nodeName: query.nodeName.trim() || undefined,
            enabled: query.enabled
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '加载失败');
            return;
        }
        tableData.value = data.data.list || [];
    }
    finally {
        tableLoading.value = false;
    }
};
const resetQuery = async () => {
    query.nodeCode = '';
    query.nodeName = '';
    query.enabled = undefined;
    await loadTableData();
};
const resetForm = () => {
    form.nodeCode = '';
    form.nodeName = '';
    form.enabled = 1;
    form.startTime = '';
    form.endTime = '';
    form.ruleJson = '{}';
    timeRange.value = [];
};
const openCreateDialog = () => {
    formMode.value = 'create';
    editingId.value = null;
    resetForm();
    formDialogVisible.value = true;
};
const openEditDialog = (item) => {
    formMode.value = 'edit';
    editingId.value = item.id;
    form.nodeCode = item.nodeCode;
    form.nodeName = resolveNodeName(item.nodeCode, item.nodeName);
    form.enabled = item.enabled;
    form.startTime = item.startTime;
    form.endTime = item.endTime;
    form.ruleJson = item.ruleJson || '{}';
    timeRange.value = [item.startTime, item.endTime];
    formDialogVisible.value = true;
};
const resolveNodeName = (nodeCode, nodeName) => {
    const code = (nodeCode || '').trim().toUpperCase();
    return nodeNameMap[code] || nodeName || '-';
};
const submitForm = async () => {
    if (!formRef.value)
        return;
    await formRef.value.validate();
    if (!Array.isArray(timeRange.value) || timeRange.value.length !== 2) {
        ElMessage.error('请选择时间窗口');
        return;
    }
    const [startTime, endTime] = timeRange.value;
    const payload = {
        nodeCode: form.nodeCode.trim(),
        nodeName: form.nodeName.trim(),
        enabled: form.enabled,
        startTime,
        endTime,
        ruleJson: form.ruleJson.trim() || '{}'
    };
    try {
        submitLoading.value = true;
        const resp = formMode.value === 'create'
            ? await createWorkflowConfigApi(payload)
            : await updateWorkflowConfigApi(editingId.value, payload);
        if (resp.data.code !== 200) {
            ElMessage.error(resp.data.message || '保存失败');
            return;
        }
        ElMessage.success('保存成功，流程配置已即时生效');
        formDialogVisible.value = false;
        await loadTableData();
    }
    finally {
        submitLoading.value = false;
    }
};
const removeNode = async (id) => {
    try {
        await ElMessageBox.confirm('删除后该流程节点将不可用，确认继续？', '删除确认', {
            type: 'warning'
        });
        const { data } = await deleteWorkflowConfigApi(id);
        if (data.code !== 200) {
            ElMessage.error(data.message || '删除失败');
            return;
        }
        ElMessage.success('删除成功');
        await loadTableData();
    }
    catch (_error) {
        // User cancelled.
    }
};
void loadTableData();
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "admin-workflow-page" },
});
const __VLS_0 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({}));
const __VLS_2 = __VLS_1({}, ...__VLS_functionalComponentArgsRest(__VLS_1));
__VLS_3.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_3.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "header-row" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
    const __VLS_4 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_5 = __VLS_asFunctionalComponent(__VLS_4, new __VLS_4({
        ...{ 'onClick': {} },
        type: "primary",
    }));
    const __VLS_6 = __VLS_5({
        ...{ 'onClick': {} },
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_5));
    let __VLS_8;
    let __VLS_9;
    let __VLS_10;
    const __VLS_11 = {
        onClick: (__VLS_ctx.openCreateDialog)
    };
    __VLS_7.slots.default;
    var __VLS_7;
}
const __VLS_12 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_13 = __VLS_asFunctionalComponent(__VLS_12, new __VLS_12({
    inline: (true),
    model: (__VLS_ctx.query),
    ...{ class: "search-form" },
}));
const __VLS_14 = __VLS_13({
    inline: (true),
    model: (__VLS_ctx.query),
    ...{ class: "search-form" },
}, ...__VLS_functionalComponentArgsRest(__VLS_13));
__VLS_15.slots.default;
const __VLS_16 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_17 = __VLS_asFunctionalComponent(__VLS_16, new __VLS_16({
    label: "节点编码",
}));
const __VLS_18 = __VLS_17({
    label: "节点编码",
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
__VLS_19.slots.default;
const __VLS_20 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_21 = __VLS_asFunctionalComponent(__VLS_20, new __VLS_20({
    modelValue: (__VLS_ctx.query.nodeCode),
    clearable: true,
    placeholder: "如 PROJECT_APPLY",
}));
const __VLS_22 = __VLS_21({
    modelValue: (__VLS_ctx.query.nodeCode),
    clearable: true,
    placeholder: "如 PROJECT_APPLY",
}, ...__VLS_functionalComponentArgsRest(__VLS_21));
var __VLS_19;
const __VLS_24 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_25 = __VLS_asFunctionalComponent(__VLS_24, new __VLS_24({
    label: "节点名称",
}));
const __VLS_26 = __VLS_25({
    label: "节点名称",
}, ...__VLS_functionalComponentArgsRest(__VLS_25));
__VLS_27.slots.default;
const __VLS_28 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_29 = __VLS_asFunctionalComponent(__VLS_28, new __VLS_28({
    modelValue: (__VLS_ctx.query.nodeName),
    clearable: true,
    placeholder: "请输入名称",
}));
const __VLS_30 = __VLS_29({
    modelValue: (__VLS_ctx.query.nodeName),
    clearable: true,
    placeholder: "请输入名称",
}, ...__VLS_functionalComponentArgsRest(__VLS_29));
var __VLS_27;
const __VLS_32 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_33 = __VLS_asFunctionalComponent(__VLS_32, new __VLS_32({
    label: "状态",
}));
const __VLS_34 = __VLS_33({
    label: "状态",
}, ...__VLS_functionalComponentArgsRest(__VLS_33));
__VLS_35.slots.default;
const __VLS_36 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent(__VLS_36, new __VLS_36({
    modelValue: (__VLS_ctx.query.enabled),
    clearable: true,
    placeholder: "全部",
}));
const __VLS_38 = __VLS_37({
    modelValue: (__VLS_ctx.query.enabled),
    clearable: true,
    placeholder: "全部",
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
__VLS_39.slots.default;
const __VLS_40 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_41 = __VLS_asFunctionalComponent(__VLS_40, new __VLS_40({
    label: "启用",
    value: (1),
}));
const __VLS_42 = __VLS_41({
    label: "启用",
    value: (1),
}, ...__VLS_functionalComponentArgsRest(__VLS_41));
const __VLS_44 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_45 = __VLS_asFunctionalComponent(__VLS_44, new __VLS_44({
    label: "停用",
    value: (0),
}));
const __VLS_46 = __VLS_45({
    label: "停用",
    value: (0),
}, ...__VLS_functionalComponentArgsRest(__VLS_45));
var __VLS_39;
var __VLS_35;
const __VLS_48 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_49 = __VLS_asFunctionalComponent(__VLS_48, new __VLS_48({}));
const __VLS_50 = __VLS_49({}, ...__VLS_functionalComponentArgsRest(__VLS_49));
__VLS_51.slots.default;
const __VLS_52 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_53 = __VLS_asFunctionalComponent(__VLS_52, new __VLS_52({
    ...{ 'onClick': {} },
    type: "primary",
}));
const __VLS_54 = __VLS_53({
    ...{ 'onClick': {} },
    type: "primary",
}, ...__VLS_functionalComponentArgsRest(__VLS_53));
let __VLS_56;
let __VLS_57;
let __VLS_58;
const __VLS_59 = {
    onClick: (__VLS_ctx.loadTableData)
};
__VLS_55.slots.default;
var __VLS_55;
const __VLS_60 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_61 = __VLS_asFunctionalComponent(__VLS_60, new __VLS_60({
    ...{ 'onClick': {} },
}));
const __VLS_62 = __VLS_61({
    ...{ 'onClick': {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_61));
let __VLS_64;
let __VLS_65;
let __VLS_66;
const __VLS_67 = {
    onClick: (__VLS_ctx.resetQuery)
};
__VLS_63.slots.default;
var __VLS_63;
var __VLS_51;
var __VLS_15;
const __VLS_68 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_69 = __VLS_asFunctionalComponent(__VLS_68, new __VLS_68({
    data: (__VLS_ctx.tableData),
}));
const __VLS_70 = __VLS_69({
    data: (__VLS_ctx.tableData),
}, ...__VLS_functionalComponentArgsRest(__VLS_69));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.tableLoading) }, null, null);
__VLS_71.slots.default;
{
    const { empty: __VLS_thisSlot } = __VLS_71.slots;
    const __VLS_72 = {}.ElEmpty;
    /** @type {[typeof __VLS_components.ElEmpty, typeof __VLS_components.elEmpty, ]} */ ;
    // @ts-ignore
    const __VLS_73 = __VLS_asFunctionalComponent(__VLS_72, new __VLS_72({
        image: (__VLS_ctx.emptyImage),
        description: "暂无流程节点配置",
    }));
    const __VLS_74 = __VLS_73({
        image: (__VLS_ctx.emptyImage),
        description: "暂无流程节点配置",
    }, ...__VLS_functionalComponentArgsRest(__VLS_73));
}
const __VLS_76 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_77 = __VLS_asFunctionalComponent(__VLS_76, new __VLS_76({
    prop: "nodeCode",
    label: "节点编码",
    minWidth: "140",
}));
const __VLS_78 = __VLS_77({
    prop: "nodeCode",
    label: "节点编码",
    minWidth: "140",
}, ...__VLS_functionalComponentArgsRest(__VLS_77));
const __VLS_80 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_81 = __VLS_asFunctionalComponent(__VLS_80, new __VLS_80({
    label: "节点名称",
    minWidth: "150",
}));
const __VLS_82 = __VLS_81({
    label: "节点名称",
    minWidth: "150",
}, ...__VLS_functionalComponentArgsRest(__VLS_81));
__VLS_83.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_83.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    (__VLS_ctx.resolveNodeName(row.nodeCode, row.nodeName));
}
var __VLS_83;
const __VLS_84 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_85 = __VLS_asFunctionalComponent(__VLS_84, new __VLS_84({
    label: "时间窗口",
    minWidth: "280",
}));
const __VLS_86 = __VLS_85({
    label: "时间窗口",
    minWidth: "280",
}, ...__VLS_functionalComponentArgsRest(__VLS_85));
__VLS_87.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_87.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    (row.startTime);
    (row.endTime);
}
var __VLS_87;
const __VLS_88 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_89 = __VLS_asFunctionalComponent(__VLS_88, new __VLS_88({
    label: "状态",
    width: "100",
}));
const __VLS_90 = __VLS_89({
    label: "状态",
    width: "100",
}, ...__VLS_functionalComponentArgsRest(__VLS_89));
__VLS_91.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_91.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_92 = {}.ElTag;
    /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
    // @ts-ignore
    const __VLS_93 = __VLS_asFunctionalComponent(__VLS_92, new __VLS_92({
        type: (row.enabled === 1 ? 'success' : 'info'),
    }));
    const __VLS_94 = __VLS_93({
        type: (row.enabled === 1 ? 'success' : 'info'),
    }, ...__VLS_functionalComponentArgsRest(__VLS_93));
    __VLS_95.slots.default;
    (row.enabled === 1 ? '启用' : '停用');
    var __VLS_95;
}
var __VLS_91;
const __VLS_96 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_97 = __VLS_asFunctionalComponent(__VLS_96, new __VLS_96({
    prop: "ruleJson",
    label: "规则JSON",
    minWidth: "220",
    showOverflowTooltip: true,
}));
const __VLS_98 = __VLS_97({
    prop: "ruleJson",
    label: "规则JSON",
    minWidth: "220",
    showOverflowTooltip: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_97));
const __VLS_100 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_101 = __VLS_asFunctionalComponent(__VLS_100, new __VLS_100({
    prop: "updatedAt",
    label: "更新时间",
    minWidth: "170",
}));
const __VLS_102 = __VLS_101({
    prop: "updatedAt",
    label: "更新时间",
    minWidth: "170",
}, ...__VLS_functionalComponentArgsRest(__VLS_101));
const __VLS_104 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_105 = __VLS_asFunctionalComponent(__VLS_104, new __VLS_104({
    label: "操作",
    width: "160",
    fixed: "right",
}));
const __VLS_106 = __VLS_105({
    label: "操作",
    width: "160",
    fixed: "right",
}, ...__VLS_functionalComponentArgsRest(__VLS_105));
__VLS_107.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_107.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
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
            __VLS_ctx.openEditDialog(row);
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
        type: "danger",
    }));
    const __VLS_118 = __VLS_117({
        ...{ 'onClick': {} },
        link: true,
        type: "danger",
    }, ...__VLS_functionalComponentArgsRest(__VLS_117));
    let __VLS_120;
    let __VLS_121;
    let __VLS_122;
    const __VLS_123 = {
        onClick: (...[$event]) => {
            __VLS_ctx.removeNode(row.id);
        }
    };
    __VLS_119.slots.default;
    var __VLS_119;
}
var __VLS_107;
var __VLS_71;
var __VLS_3;
const __VLS_124 = {}.ElDialog;
/** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
// @ts-ignore
const __VLS_125 = __VLS_asFunctionalComponent(__VLS_124, new __VLS_124({
    modelValue: (__VLS_ctx.formDialogVisible),
    title: (__VLS_ctx.formMode === 'create' ? '新增流程节点' : '编辑流程节点'),
    width: "640px",
}));
const __VLS_126 = __VLS_125({
    modelValue: (__VLS_ctx.formDialogVisible),
    title: (__VLS_ctx.formMode === 'create' ? '新增流程节点' : '编辑流程节点'),
    width: "640px",
}, ...__VLS_functionalComponentArgsRest(__VLS_125));
__VLS_127.slots.default;
const __VLS_128 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_129 = __VLS_asFunctionalComponent(__VLS_128, new __VLS_128({
    ref: "formRef",
    model: (__VLS_ctx.form),
    rules: (__VLS_ctx.rules),
    labelWidth: "110px",
}));
const __VLS_130 = __VLS_129({
    ref: "formRef",
    model: (__VLS_ctx.form),
    rules: (__VLS_ctx.rules),
    labelWidth: "110px",
}, ...__VLS_functionalComponentArgsRest(__VLS_129));
/** @type {typeof __VLS_ctx.formRef} */ ;
var __VLS_132 = {};
__VLS_131.slots.default;
const __VLS_134 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_135 = __VLS_asFunctionalComponent(__VLS_134, new __VLS_134({
    label: "节点编码",
    prop: "nodeCode",
}));
const __VLS_136 = __VLS_135({
    label: "节点编码",
    prop: "nodeCode",
}, ...__VLS_functionalComponentArgsRest(__VLS_135));
__VLS_137.slots.default;
const __VLS_138 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_139 = __VLS_asFunctionalComponent(__VLS_138, new __VLS_138({
    modelValue: (__VLS_ctx.form.nodeCode),
    placeholder: "仅字母数字下划线",
}));
const __VLS_140 = __VLS_139({
    modelValue: (__VLS_ctx.form.nodeCode),
    placeholder: "仅字母数字下划线",
}, ...__VLS_functionalComponentArgsRest(__VLS_139));
var __VLS_137;
const __VLS_142 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_143 = __VLS_asFunctionalComponent(__VLS_142, new __VLS_142({
    label: "节点名称",
    prop: "nodeName",
}));
const __VLS_144 = __VLS_143({
    label: "节点名称",
    prop: "nodeName",
}, ...__VLS_functionalComponentArgsRest(__VLS_143));
__VLS_145.slots.default;
const __VLS_146 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_147 = __VLS_asFunctionalComponent(__VLS_146, new __VLS_146({
    modelValue: (__VLS_ctx.form.nodeName),
    placeholder: "请输入节点名称",
}));
const __VLS_148 = __VLS_147({
    modelValue: (__VLS_ctx.form.nodeName),
    placeholder: "请输入节点名称",
}, ...__VLS_functionalComponentArgsRest(__VLS_147));
var __VLS_145;
const __VLS_150 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_151 = __VLS_asFunctionalComponent(__VLS_150, new __VLS_150({
    label: "启用状态",
    prop: "enabled",
}));
const __VLS_152 = __VLS_151({
    label: "启用状态",
    prop: "enabled",
}, ...__VLS_functionalComponentArgsRest(__VLS_151));
__VLS_153.slots.default;
const __VLS_154 = {}.ElSwitch;
/** @type {[typeof __VLS_components.ElSwitch, typeof __VLS_components.elSwitch, ]} */ ;
// @ts-ignore
const __VLS_155 = __VLS_asFunctionalComponent(__VLS_154, new __VLS_154({
    modelValue: (__VLS_ctx.enabledSwitch),
}));
const __VLS_156 = __VLS_155({
    modelValue: (__VLS_ctx.enabledSwitch),
}, ...__VLS_functionalComponentArgsRest(__VLS_155));
var __VLS_153;
const __VLS_158 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_159 = __VLS_asFunctionalComponent(__VLS_158, new __VLS_158({
    label: "时间窗口",
    prop: "timeRange",
}));
const __VLS_160 = __VLS_159({
    label: "时间窗口",
    prop: "timeRange",
}, ...__VLS_functionalComponentArgsRest(__VLS_159));
__VLS_161.slots.default;
const __VLS_162 = {}.ElDatePicker;
/** @type {[typeof __VLS_components.ElDatePicker, typeof __VLS_components.elDatePicker, ]} */ ;
// @ts-ignore
const __VLS_163 = __VLS_asFunctionalComponent(__VLS_162, new __VLS_162({
    modelValue: (__VLS_ctx.timeRange),
    type: "datetimerange",
    valueFormat: "YYYY-MM-DD HH:mm:ss",
    rangeSeparator: "至",
    startPlaceholder: "开始时间",
    endPlaceholder: "结束时间",
}));
const __VLS_164 = __VLS_163({
    modelValue: (__VLS_ctx.timeRange),
    type: "datetimerange",
    valueFormat: "YYYY-MM-DD HH:mm:ss",
    rangeSeparator: "至",
    startPlaceholder: "开始时间",
    endPlaceholder: "结束时间",
}, ...__VLS_functionalComponentArgsRest(__VLS_163));
var __VLS_161;
const __VLS_166 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_167 = __VLS_asFunctionalComponent(__VLS_166, new __VLS_166({
    label: "规则JSON",
}));
const __VLS_168 = __VLS_167({
    label: "规则JSON",
}, ...__VLS_functionalComponentArgsRest(__VLS_167));
__VLS_169.slots.default;
const __VLS_170 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_171 = __VLS_asFunctionalComponent(__VLS_170, new __VLS_170({
    modelValue: (__VLS_ctx.form.ruleJson),
    type: "textarea",
    rows: (4),
    placeholder: "默认 {}",
}));
const __VLS_172 = __VLS_171({
    modelValue: (__VLS_ctx.form.ruleJson),
    type: "textarea",
    rows: (4),
    placeholder: "默认 {}",
}, ...__VLS_functionalComponentArgsRest(__VLS_171));
var __VLS_169;
var __VLS_131;
{
    const { footer: __VLS_thisSlot } = __VLS_127.slots;
    const __VLS_174 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_175 = __VLS_asFunctionalComponent(__VLS_174, new __VLS_174({
        ...{ 'onClick': {} },
    }));
    const __VLS_176 = __VLS_175({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_175));
    let __VLS_178;
    let __VLS_179;
    let __VLS_180;
    const __VLS_181 = {
        onClick: (...[$event]) => {
            __VLS_ctx.formDialogVisible = false;
        }
    };
    __VLS_177.slots.default;
    var __VLS_177;
    const __VLS_182 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_183 = __VLS_asFunctionalComponent(__VLS_182, new __VLS_182({
        ...{ 'onClick': {} },
        type: "primary",
        loading: (__VLS_ctx.submitLoading),
    }));
    const __VLS_184 = __VLS_183({
        ...{ 'onClick': {} },
        type: "primary",
        loading: (__VLS_ctx.submitLoading),
    }, ...__VLS_functionalComponentArgsRest(__VLS_183));
    let __VLS_186;
    let __VLS_187;
    let __VLS_188;
    const __VLS_189 = {
        onClick: (__VLS_ctx.submitForm)
    };
    __VLS_185.slots.default;
    var __VLS_185;
}
var __VLS_127;
/** @type {__VLS_StyleScopedClasses['admin-workflow-page']} */ ;
/** @type {__VLS_StyleScopedClasses['header-row']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['search-form']} */ ;
// @ts-ignore
var __VLS_133 = __VLS_132;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            emptyImage: emptyImage,
            tableLoading: tableLoading,
            submitLoading: submitLoading,
            formDialogVisible: formDialogVisible,
            formMode: formMode,
            tableData: tableData,
            formRef: formRef,
            query: query,
            form: form,
            timeRange: timeRange,
            enabledSwitch: enabledSwitch,
            rules: rules,
            loadTableData: loadTableData,
            resetQuery: resetQuery,
            openCreateDialog: openCreateDialog,
            openEditDialog: openEditDialog,
            resolveNodeName: resolveNodeName,
            submitForm: submitForm,
            removeNode: removeNode,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
