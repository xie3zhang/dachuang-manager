import { reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import { pageOperationLogApi, searchProjectApi, syncProjectIndexApi } from '@/api/setting';
import { labelOperationModule, labelOperationType, labelProjectStatus } from '@/utils/labels';
const activeTab = ref('search');
const searchLoading = ref(false);
const logLoading = ref(false);
const syncLoading = ref(false);
const searchList = ref([]);
const logList = ref([]);
const searchEngine = ref('DB');
const searchQuery = reactive({
    projectName: '',
    leaderUsername: '',
    collegeName: '',
    keyword: ''
});
const logQuery = reactive({
    moduleName: '',
    operationType: '',
    username: '',
    keyword: ''
});
const logTimeRange = ref([]);
const loadSearchTable = async () => {
    try {
        searchLoading.value = true;
        const { data } = await searchProjectApi({
            page: 1,
            size: 50,
            projectName: searchQuery.projectName.trim() || undefined,
            leaderUsername: searchQuery.leaderUsername.trim() || undefined,
            collegeName: searchQuery.collegeName.trim() || undefined,
            keyword: searchQuery.keyword.trim() || undefined
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '检索失败');
            return;
        }
        searchList.value = data.data.list || [];
        searchEngine.value = data.data.engine === 'ES' ? 'ES' : 'DB';
    }
    finally {
        searchLoading.value = false;
    }
};
const resetSearchQuery = async () => {
    searchQuery.projectName = '';
    searchQuery.leaderUsername = '';
    searchQuery.collegeName = '';
    searchQuery.keyword = '';
    await loadSearchTable();
};
const syncProjectIndex = async () => {
    try {
        syncLoading.value = true;
        const { data } = await syncProjectIndexApi();
        if (data.code !== 200) {
            ElMessage.error(data.message || '同步失败');
            return;
        }
        ElMessage.success(`同步成功，共写入 ${data.data.total} 条索引`);
        await loadSearchTable();
    }
    finally {
        syncLoading.value = false;
    }
};
const loadLogTable = async () => {
    try {
        logLoading.value = true;
        const { data } = await pageOperationLogApi({
            page: 1,
            size: 50,
            moduleName: logQuery.moduleName.trim() || undefined,
            operationType: logQuery.operationType.trim() || undefined,
            username: logQuery.username.trim() || undefined,
            keyword: logQuery.keyword.trim() || undefined,
            startTime: Array.isArray(logTimeRange.value) ? logTimeRange.value[0] : undefined,
            endTime: Array.isArray(logTimeRange.value) ? logTimeRange.value[1] : undefined
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '日志查询失败');
            return;
        }
        logList.value = data.data.list || [];
    }
    finally {
        logLoading.value = false;
    }
};
const resetLogQuery = async () => {
    logQuery.moduleName = '';
    logQuery.operationType = '';
    logQuery.username = '';
    logQuery.keyword = '';
    logTimeRange.value = [];
    await loadLogTable();
};
void loadSearchTable();
void loadLogTable();
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "admin-setting-page" },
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
    label: "项目检索（ES）",
    name: "search",
}));
const __VLS_6 = __VLS_5({
    label: "项目检索（ES）",
    name: "search",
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
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "header-row" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
    __VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
        ...{ class: "header-actions" },
    });
    const __VLS_12 = {}.ElTag;
    /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
    // @ts-ignore
    const __VLS_13 = __VLS_asFunctionalComponent(__VLS_12, new __VLS_12({
        type: "info",
    }));
    const __VLS_14 = __VLS_13({
        type: "info",
    }, ...__VLS_functionalComponentArgsRest(__VLS_13));
    __VLS_15.slots.default;
    (__VLS_ctx.searchEngine);
    var __VLS_15;
    const __VLS_16 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_17 = __VLS_asFunctionalComponent(__VLS_16, new __VLS_16({
        ...{ 'onClick': {} },
        loading: (__VLS_ctx.syncLoading),
    }));
    const __VLS_18 = __VLS_17({
        ...{ 'onClick': {} },
        loading: (__VLS_ctx.syncLoading),
    }, ...__VLS_functionalComponentArgsRest(__VLS_17));
    let __VLS_20;
    let __VLS_21;
    let __VLS_22;
    const __VLS_23 = {
        onClick: (__VLS_ctx.syncProjectIndex)
    };
    __VLS_19.slots.default;
    var __VLS_19;
}
const __VLS_24 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_25 = __VLS_asFunctionalComponent(__VLS_24, new __VLS_24({
    inline: (true),
    model: (__VLS_ctx.searchQuery),
    ...{ class: "search-form" },
}));
const __VLS_26 = __VLS_25({
    inline: (true),
    model: (__VLS_ctx.searchQuery),
    ...{ class: "search-form" },
}, ...__VLS_functionalComponentArgsRest(__VLS_25));
__VLS_27.slots.default;
const __VLS_28 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_29 = __VLS_asFunctionalComponent(__VLS_28, new __VLS_28({
    label: "项目名",
}));
const __VLS_30 = __VLS_29({
    label: "项目名",
}, ...__VLS_functionalComponentArgsRest(__VLS_29));
__VLS_31.slots.default;
const __VLS_32 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_33 = __VLS_asFunctionalComponent(__VLS_32, new __VLS_32({
    modelValue: (__VLS_ctx.searchQuery.projectName),
    clearable: true,
    placeholder: "支持模糊匹配",
}));
const __VLS_34 = __VLS_33({
    modelValue: (__VLS_ctx.searchQuery.projectName),
    clearable: true,
    placeholder: "支持模糊匹配",
}, ...__VLS_functionalComponentArgsRest(__VLS_33));
var __VLS_31;
const __VLS_36 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent(__VLS_36, new __VLS_36({
    label: "负责人",
}));
const __VLS_38 = __VLS_37({
    label: "负责人",
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
__VLS_39.slots.default;
const __VLS_40 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_41 = __VLS_asFunctionalComponent(__VLS_40, new __VLS_40({
    modelValue: (__VLS_ctx.searchQuery.leaderUsername),
    clearable: true,
    placeholder: "负责人账号",
}));
const __VLS_42 = __VLS_41({
    modelValue: (__VLS_ctx.searchQuery.leaderUsername),
    clearable: true,
    placeholder: "负责人账号",
}, ...__VLS_functionalComponentArgsRest(__VLS_41));
var __VLS_39;
const __VLS_44 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_45 = __VLS_asFunctionalComponent(__VLS_44, new __VLS_44({
    label: "学院",
}));
const __VLS_46 = __VLS_45({
    label: "学院",
}, ...__VLS_functionalComponentArgsRest(__VLS_45));
__VLS_47.slots.default;
const __VLS_48 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_49 = __VLS_asFunctionalComponent(__VLS_48, new __VLS_48({
    modelValue: (__VLS_ctx.searchQuery.collegeName),
    clearable: true,
    placeholder: "学院名称",
}));
const __VLS_50 = __VLS_49({
    modelValue: (__VLS_ctx.searchQuery.collegeName),
    clearable: true,
    placeholder: "学院名称",
}, ...__VLS_functionalComponentArgsRest(__VLS_49));
var __VLS_47;
const __VLS_52 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_53 = __VLS_asFunctionalComponent(__VLS_52, new __VLS_52({
    label: "关键词",
}));
const __VLS_54 = __VLS_53({
    label: "关键词",
}, ...__VLS_functionalComponentArgsRest(__VLS_53));
__VLS_55.slots.default;
const __VLS_56 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_57 = __VLS_asFunctionalComponent(__VLS_56, new __VLS_56({
    modelValue: (__VLS_ctx.searchQuery.keyword),
    clearable: true,
    placeholder: "检索申报内容/创新点等",
}));
const __VLS_58 = __VLS_57({
    modelValue: (__VLS_ctx.searchQuery.keyword),
    clearable: true,
    placeholder: "检索申报内容/创新点等",
}, ...__VLS_functionalComponentArgsRest(__VLS_57));
var __VLS_55;
const __VLS_60 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_61 = __VLS_asFunctionalComponent(__VLS_60, new __VLS_60({}));
const __VLS_62 = __VLS_61({}, ...__VLS_functionalComponentArgsRest(__VLS_61));
__VLS_63.slots.default;
const __VLS_64 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_65 = __VLS_asFunctionalComponent(__VLS_64, new __VLS_64({
    ...{ 'onClick': {} },
    type: "primary",
}));
const __VLS_66 = __VLS_65({
    ...{ 'onClick': {} },
    type: "primary",
}, ...__VLS_functionalComponentArgsRest(__VLS_65));
let __VLS_68;
let __VLS_69;
let __VLS_70;
const __VLS_71 = {
    onClick: (__VLS_ctx.loadSearchTable)
};
__VLS_67.slots.default;
var __VLS_67;
const __VLS_72 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_73 = __VLS_asFunctionalComponent(__VLS_72, new __VLS_72({
    ...{ 'onClick': {} },
}));
const __VLS_74 = __VLS_73({
    ...{ 'onClick': {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_73));
let __VLS_76;
let __VLS_77;
let __VLS_78;
const __VLS_79 = {
    onClick: (__VLS_ctx.resetSearchQuery)
};
__VLS_75.slots.default;
var __VLS_75;
var __VLS_63;
var __VLS_27;
const __VLS_80 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_81 = __VLS_asFunctionalComponent(__VLS_80, new __VLS_80({
    data: (__VLS_ctx.searchList),
}));
const __VLS_82 = __VLS_81({
    data: (__VLS_ctx.searchList),
}, ...__VLS_functionalComponentArgsRest(__VLS_81));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.searchLoading) }, null, null);
__VLS_83.slots.default;
{
    const { empty: __VLS_thisSlot } = __VLS_83.slots;
    const __VLS_84 = {}.ElEmpty;
    /** @type {[typeof __VLS_components.ElEmpty, typeof __VLS_components.elEmpty, ]} */ ;
    // @ts-ignore
    const __VLS_85 = __VLS_asFunctionalComponent(__VLS_84, new __VLS_84({
        image: (__VLS_ctx.emptyImage),
        description: "暂无检索结果",
    }));
    const __VLS_86 = __VLS_85({
        image: (__VLS_ctx.emptyImage),
        description: "暂无检索结果",
    }, ...__VLS_functionalComponentArgsRest(__VLS_85));
}
const __VLS_88 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_89 = __VLS_asFunctionalComponent(__VLS_88, new __VLS_88({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}));
const __VLS_90 = __VLS_89({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}, ...__VLS_functionalComponentArgsRest(__VLS_89));
const __VLS_92 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_93 = __VLS_asFunctionalComponent(__VLS_92, new __VLS_92({
    prop: "projectName",
    label: "项目名称",
    minWidth: "200",
}));
const __VLS_94 = __VLS_93({
    prop: "projectName",
    label: "项目名称",
    minWidth: "200",
}, ...__VLS_functionalComponentArgsRest(__VLS_93));
const __VLS_96 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_97 = __VLS_asFunctionalComponent(__VLS_96, new __VLS_96({
    prop: "leaderUsername",
    label: "负责人",
    width: "120",
}));
const __VLS_98 = __VLS_97({
    prop: "leaderUsername",
    label: "负责人",
    width: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_97));
const __VLS_100 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_101 = __VLS_asFunctionalComponent(__VLS_100, new __VLS_100({
    prop: "collegeName",
    label: "学院",
    minWidth: "160",
}));
const __VLS_102 = __VLS_101({
    prop: "collegeName",
    label: "学院",
    minWidth: "160",
}, ...__VLS_functionalComponentArgsRest(__VLS_101));
const __VLS_104 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_105 = __VLS_asFunctionalComponent(__VLS_104, new __VLS_104({
    label: "状态",
    width: "120",
}));
const __VLS_106 = __VLS_105({
    label: "状态",
    width: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_105));
__VLS_107.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_107.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    (__VLS_ctx.labelProjectStatus(row.statusCode));
}
var __VLS_107;
const __VLS_108 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_109 = __VLS_asFunctionalComponent(__VLS_108, new __VLS_108({
    prop: "keywordHighlight",
    label: "命中摘要",
    minWidth: "220",
    showOverflowTooltip: true,
}));
const __VLS_110 = __VLS_109({
    prop: "keywordHighlight",
    label: "命中摘要",
    minWidth: "220",
    showOverflowTooltip: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_109));
const __VLS_112 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_113 = __VLS_asFunctionalComponent(__VLS_112, new __VLS_112({
    prop: "createdAt",
    label: "创建时间",
    minWidth: "170",
}));
const __VLS_114 = __VLS_113({
    prop: "createdAt",
    label: "创建时间",
    minWidth: "170",
}, ...__VLS_functionalComponentArgsRest(__VLS_113));
var __VLS_83;
var __VLS_11;
var __VLS_7;
const __VLS_116 = {}.ElTabPane;
/** @type {[typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, ]} */ ;
// @ts-ignore
const __VLS_117 = __VLS_asFunctionalComponent(__VLS_116, new __VLS_116({
    label: "操作日志查询",
    name: "log",
}));
const __VLS_118 = __VLS_117({
    label: "操作日志查询",
    name: "log",
}, ...__VLS_functionalComponentArgsRest(__VLS_117));
__VLS_119.slots.default;
const __VLS_120 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_121 = __VLS_asFunctionalComponent(__VLS_120, new __VLS_120({}));
const __VLS_122 = __VLS_121({}, ...__VLS_functionalComponentArgsRest(__VLS_121));
__VLS_123.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_123.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_124 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_125 = __VLS_asFunctionalComponent(__VLS_124, new __VLS_124({
    inline: (true),
    model: (__VLS_ctx.logQuery),
    ...{ class: "search-form" },
}));
const __VLS_126 = __VLS_125({
    inline: (true),
    model: (__VLS_ctx.logQuery),
    ...{ class: "search-form" },
}, ...__VLS_functionalComponentArgsRest(__VLS_125));
__VLS_127.slots.default;
const __VLS_128 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_129 = __VLS_asFunctionalComponent(__VLS_128, new __VLS_128({
    label: "模块",
}));
const __VLS_130 = __VLS_129({
    label: "模块",
}, ...__VLS_functionalComponentArgsRest(__VLS_129));
__VLS_131.slots.default;
const __VLS_132 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_133 = __VLS_asFunctionalComponent(__VLS_132, new __VLS_132({
    modelValue: (__VLS_ctx.logQuery.moduleName),
    clearable: true,
    placeholder: "模块名",
}));
const __VLS_134 = __VLS_133({
    modelValue: (__VLS_ctx.logQuery.moduleName),
    clearable: true,
    placeholder: "模块名",
}, ...__VLS_functionalComponentArgsRest(__VLS_133));
var __VLS_131;
const __VLS_136 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_137 = __VLS_asFunctionalComponent(__VLS_136, new __VLS_136({
    label: "操作类型",
}));
const __VLS_138 = __VLS_137({
    label: "操作类型",
}, ...__VLS_functionalComponentArgsRest(__VLS_137));
__VLS_139.slots.default;
const __VLS_140 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_141 = __VLS_asFunctionalComponent(__VLS_140, new __VLS_140({
    modelValue: (__VLS_ctx.logQuery.operationType),
    clearable: true,
    placeholder: "操作类型",
}));
const __VLS_142 = __VLS_141({
    modelValue: (__VLS_ctx.logQuery.operationType),
    clearable: true,
    placeholder: "操作类型",
}, ...__VLS_functionalComponentArgsRest(__VLS_141));
var __VLS_139;
const __VLS_144 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_145 = __VLS_asFunctionalComponent(__VLS_144, new __VLS_144({
    label: "操作人",
}));
const __VLS_146 = __VLS_145({
    label: "操作人",
}, ...__VLS_functionalComponentArgsRest(__VLS_145));
__VLS_147.slots.default;
const __VLS_148 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_149 = __VLS_asFunctionalComponent(__VLS_148, new __VLS_148({
    modelValue: (__VLS_ctx.logQuery.username),
    clearable: true,
    placeholder: "用户名",
}));
const __VLS_150 = __VLS_149({
    modelValue: (__VLS_ctx.logQuery.username),
    clearable: true,
    placeholder: "用户名",
}, ...__VLS_functionalComponentArgsRest(__VLS_149));
var __VLS_147;
const __VLS_152 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_153 = __VLS_asFunctionalComponent(__VLS_152, new __VLS_152({
    label: "关键词",
}));
const __VLS_154 = __VLS_153({
    label: "关键词",
}, ...__VLS_functionalComponentArgsRest(__VLS_153));
__VLS_155.slots.default;
const __VLS_156 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_157 = __VLS_asFunctionalComponent(__VLS_156, new __VLS_156({
    modelValue: (__VLS_ctx.logQuery.keyword),
    clearable: true,
    placeholder: "路径/参数关键词",
}));
const __VLS_158 = __VLS_157({
    modelValue: (__VLS_ctx.logQuery.keyword),
    clearable: true,
    placeholder: "路径/参数关键词",
}, ...__VLS_functionalComponentArgsRest(__VLS_157));
var __VLS_155;
const __VLS_160 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_161 = __VLS_asFunctionalComponent(__VLS_160, new __VLS_160({
    label: "时间范围",
}));
const __VLS_162 = __VLS_161({
    label: "时间范围",
}, ...__VLS_functionalComponentArgsRest(__VLS_161));
__VLS_163.slots.default;
const __VLS_164 = {}.ElDatePicker;
/** @type {[typeof __VLS_components.ElDatePicker, typeof __VLS_components.elDatePicker, ]} */ ;
// @ts-ignore
const __VLS_165 = __VLS_asFunctionalComponent(__VLS_164, new __VLS_164({
    modelValue: (__VLS_ctx.logTimeRange),
    type: "datetimerange",
    valueFormat: "YYYY-MM-DD HH:mm:ss",
    rangeSeparator: "至",
    startPlaceholder: "开始时间",
    endPlaceholder: "结束时间",
}));
const __VLS_166 = __VLS_165({
    modelValue: (__VLS_ctx.logTimeRange),
    type: "datetimerange",
    valueFormat: "YYYY-MM-DD HH:mm:ss",
    rangeSeparator: "至",
    startPlaceholder: "开始时间",
    endPlaceholder: "结束时间",
}, ...__VLS_functionalComponentArgsRest(__VLS_165));
var __VLS_163;
const __VLS_168 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_169 = __VLS_asFunctionalComponent(__VLS_168, new __VLS_168({}));
const __VLS_170 = __VLS_169({}, ...__VLS_functionalComponentArgsRest(__VLS_169));
__VLS_171.slots.default;
const __VLS_172 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_173 = __VLS_asFunctionalComponent(__VLS_172, new __VLS_172({
    ...{ 'onClick': {} },
    type: "primary",
}));
const __VLS_174 = __VLS_173({
    ...{ 'onClick': {} },
    type: "primary",
}, ...__VLS_functionalComponentArgsRest(__VLS_173));
let __VLS_176;
let __VLS_177;
let __VLS_178;
const __VLS_179 = {
    onClick: (__VLS_ctx.loadLogTable)
};
__VLS_175.slots.default;
var __VLS_175;
const __VLS_180 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_181 = __VLS_asFunctionalComponent(__VLS_180, new __VLS_180({
    ...{ 'onClick': {} },
}));
const __VLS_182 = __VLS_181({
    ...{ 'onClick': {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_181));
let __VLS_184;
let __VLS_185;
let __VLS_186;
const __VLS_187 = {
    onClick: (__VLS_ctx.resetLogQuery)
};
__VLS_183.slots.default;
var __VLS_183;
var __VLS_171;
var __VLS_127;
const __VLS_188 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_189 = __VLS_asFunctionalComponent(__VLS_188, new __VLS_188({
    data: (__VLS_ctx.logList),
}));
const __VLS_190 = __VLS_189({
    data: (__VLS_ctx.logList),
}, ...__VLS_functionalComponentArgsRest(__VLS_189));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.logLoading) }, null, null);
__VLS_191.slots.default;
{
    const { empty: __VLS_thisSlot } = __VLS_191.slots;
    const __VLS_192 = {}.ElEmpty;
    /** @type {[typeof __VLS_components.ElEmpty, typeof __VLS_components.elEmpty, ]} */ ;
    // @ts-ignore
    const __VLS_193 = __VLS_asFunctionalComponent(__VLS_192, new __VLS_192({
        image: (__VLS_ctx.emptyImage),
        description: "暂无日志记录",
    }));
    const __VLS_194 = __VLS_193({
        image: (__VLS_ctx.emptyImage),
        description: "暂无日志记录",
    }, ...__VLS_functionalComponentArgsRest(__VLS_193));
}
const __VLS_196 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_197 = __VLS_asFunctionalComponent(__VLS_196, new __VLS_196({
    prop: "createdAt",
    label: "时间",
    minWidth: "170",
}));
const __VLS_198 = __VLS_197({
    prop: "createdAt",
    label: "时间",
    minWidth: "170",
}, ...__VLS_functionalComponentArgsRest(__VLS_197));
const __VLS_200 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_201 = __VLS_asFunctionalComponent(__VLS_200, new __VLS_200({
    prop: "username",
    label: "操作人",
    width: "120",
}));
const __VLS_202 = __VLS_201({
    prop: "username",
    label: "操作人",
    width: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_201));
const __VLS_204 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_205 = __VLS_asFunctionalComponent(__VLS_204, new __VLS_204({
    label: "模块",
    width: "150",
}));
const __VLS_206 = __VLS_205({
    label: "模块",
    width: "150",
}, ...__VLS_functionalComponentArgsRest(__VLS_205));
__VLS_207.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_207.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    (__VLS_ctx.labelOperationModule(row.moduleName));
}
var __VLS_207;
const __VLS_208 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_209 = __VLS_asFunctionalComponent(__VLS_208, new __VLS_208({
    label: "类型",
    width: "150",
}));
const __VLS_210 = __VLS_209({
    label: "类型",
    width: "150",
}, ...__VLS_functionalComponentArgsRest(__VLS_209));
__VLS_211.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_211.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    (__VLS_ctx.labelOperationType(row.operationType));
}
var __VLS_211;
const __VLS_212 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_213 = __VLS_asFunctionalComponent(__VLS_212, new __VLS_212({
    prop: "requestPath",
    label: "路径",
    minWidth: "220",
    showOverflowTooltip: true,
}));
const __VLS_214 = __VLS_213({
    prop: "requestPath",
    label: "路径",
    minWidth: "220",
    showOverflowTooltip: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_213));
const __VLS_216 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_217 = __VLS_asFunctionalComponent(__VLS_216, new __VLS_216({
    prop: "requestParam",
    label: "参数",
    minWidth: "220",
    showOverflowTooltip: true,
}));
const __VLS_218 = __VLS_217({
    prop: "requestParam",
    label: "参数",
    minWidth: "220",
    showOverflowTooltip: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_217));
const __VLS_220 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_221 = __VLS_asFunctionalComponent(__VLS_220, new __VLS_220({
    prop: "resultCode",
    label: "结果码",
    width: "100",
}));
const __VLS_222 = __VLS_221({
    prop: "resultCode",
    label: "结果码",
    width: "100",
}, ...__VLS_functionalComponentArgsRest(__VLS_221));
var __VLS_191;
var __VLS_123;
var __VLS_119;
var __VLS_3;
/** @type {__VLS_StyleScopedClasses['admin-setting-page']} */ ;
/** @type {__VLS_StyleScopedClasses['header-row']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['header-actions']} */ ;
/** @type {__VLS_StyleScopedClasses['search-form']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['search-form']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            emptyImage: emptyImage,
            labelOperationModule: labelOperationModule,
            labelOperationType: labelOperationType,
            labelProjectStatus: labelProjectStatus,
            activeTab: activeTab,
            searchLoading: searchLoading,
            logLoading: logLoading,
            syncLoading: syncLoading,
            searchList: searchList,
            logList: logList,
            searchEngine: searchEngine,
            searchQuery: searchQuery,
            logQuery: logQuery,
            logTimeRange: logTimeRange,
            loadSearchTable: loadSearchTable,
            resetSearchQuery: resetSearchQuery,
            syncProjectIndex: syncProjectIndex,
            loadLogTable: loadLogTable,
            resetLogQuery: resetLogQuery,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
