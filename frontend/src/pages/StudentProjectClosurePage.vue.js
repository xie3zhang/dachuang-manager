import { onMounted, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import emptyImage from '@/img/common/empty-data.png';
import AttachmentUpload from '@/components/AttachmentUpload.vue';
import { studentProjectOptionsApi } from '@/api/process';
import { labelAchievementType, labelReviewStatus } from '@/utils/labels';
import { pageAchievementApi, pageClosureApi, submitAchievementApi, submitClosureApi } from '@/api/closure';
const activeTab = ref('closure');
const submitLoading = ref(false);
const closureLoading = ref(false);
const achievementLoading = ref(false);
const projectOptions = ref([]);
const closureList = ref([]);
const achievementList = ref([]);
const closureForm = reactive({
    projectId: undefined,
    summary: '',
    finalScore: 90
});
const achievementForm = reactive({
    projectId: undefined,
    achievementType: '',
    title: '',
    description: '',
    filePath: ''
});
const loadProjectOptions = async () => {
    const { data } = await studentProjectOptionsApi();
    if (data.code === 200) {
        projectOptions.value = data.data || [];
    }
};
const loadClosure = async () => {
    try {
        closureLoading.value = true;
        const { data } = await pageClosureApi({ page: 1, size: 50 });
        if (data.code === 200)
            closureList.value = data.data.list || [];
    }
    finally {
        closureLoading.value = false;
    }
};
const loadAchievement = async () => {
    try {
        achievementLoading.value = true;
        const { data } = await pageAchievementApi({ page: 1, size: 50 });
        if (data.code === 200)
            achievementList.value = data.data.list || [];
    }
    finally {
        achievementLoading.value = false;
    }
};
const submitClosure = async () => {
    if (!closureForm.projectId || !closureForm.summary.trim()) {
        ElMessage.error('请完整填写结题信息');
        return;
    }
    try {
        submitLoading.value = true;
        const { data } = await submitClosureApi({
            projectId: closureForm.projectId,
            summary: closureForm.summary.trim(),
            finalScore: Number(closureForm.finalScore)
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '提交失败');
            return;
        }
        ElMessage.success('结题提交成功');
        closureForm.summary = '';
        await loadClosure();
    }
    catch (_error) {
        ElMessage.error('提交失败');
    }
    finally {
        submitLoading.value = false;
    }
};
const submitAchievement = async () => {
    if (!achievementForm.projectId || !achievementForm.achievementType || !achievementForm.title.trim()) {
        ElMessage.error('请完整填写成果信息');
        return;
    }
    try {
        submitLoading.value = true;
        const { data } = await submitAchievementApi({
            projectId: achievementForm.projectId,
            achievementType: achievementForm.achievementType,
            title: achievementForm.title.trim(),
            description: achievementForm.description.trim() || undefined,
            filePath: achievementForm.filePath.trim() || undefined
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '上传失败');
            return;
        }
        ElMessage.success('成果上传成功');
        achievementForm.title = '';
        achievementForm.description = '';
        achievementForm.filePath = '';
        await loadAchievement();
    }
    catch (_error) {
        ElMessage.error('上传失败');
    }
    finally {
        submitLoading.value = false;
    }
};
onMounted(async () => {
    await loadProjectOptions();
    await loadClosure();
    await loadAchievement();
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "student-project-closure-page" },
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
    label: "结题提交",
    name: "closure",
}));
const __VLS_6 = __VLS_5({
    label: "结题提交",
    name: "closure",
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
    model: (__VLS_ctx.closureForm),
    labelWidth: "110px",
}));
const __VLS_14 = __VLS_13({
    model: (__VLS_ctx.closureForm),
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
    modelValue: (__VLS_ctx.closureForm.projectId),
    placeholder: "请选择项目",
}));
const __VLS_22 = __VLS_21({
    modelValue: (__VLS_ctx.closureForm.projectId),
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
    label: "结题评分",
}));
const __VLS_30 = __VLS_29({
    label: "结题评分",
}, ...__VLS_functionalComponentArgsRest(__VLS_29));
__VLS_31.slots.default;
const __VLS_32 = {}.ElInputNumber;
/** @type {[typeof __VLS_components.ElInputNumber, typeof __VLS_components.elInputNumber, ]} */ ;
// @ts-ignore
const __VLS_33 = __VLS_asFunctionalComponent(__VLS_32, new __VLS_32({
    modelValue: (__VLS_ctx.closureForm.finalScore),
    min: (0),
    max: (100),
    precision: (2),
}));
const __VLS_34 = __VLS_33({
    modelValue: (__VLS_ctx.closureForm.finalScore),
    min: (0),
    max: (100),
    precision: (2),
}, ...__VLS_functionalComponentArgsRest(__VLS_33));
var __VLS_31;
const __VLS_36 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent(__VLS_36, new __VLS_36({
    label: "结题总结",
}));
const __VLS_38 = __VLS_37({
    label: "结题总结",
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
__VLS_39.slots.default;
const __VLS_40 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_41 = __VLS_asFunctionalComponent(__VLS_40, new __VLS_40({
    modelValue: (__VLS_ctx.closureForm.summary),
    type: "textarea",
    rows: (4),
}));
const __VLS_42 = __VLS_41({
    modelValue: (__VLS_ctx.closureForm.summary),
    type: "textarea",
    rows: (4),
}, ...__VLS_functionalComponentArgsRest(__VLS_41));
var __VLS_39;
const __VLS_44 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_45 = __VLS_asFunctionalComponent(__VLS_44, new __VLS_44({}));
const __VLS_46 = __VLS_45({}, ...__VLS_functionalComponentArgsRest(__VLS_45));
__VLS_47.slots.default;
const __VLS_48 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_49 = __VLS_asFunctionalComponent(__VLS_48, new __VLS_48({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitLoading),
}));
const __VLS_50 = __VLS_49({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitLoading),
}, ...__VLS_functionalComponentArgsRest(__VLS_49));
let __VLS_52;
let __VLS_53;
let __VLS_54;
const __VLS_55 = {
    onClick: (__VLS_ctx.submitClosure)
};
__VLS_51.slots.default;
var __VLS_51;
var __VLS_47;
var __VLS_15;
var __VLS_11;
const __VLS_56 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_57 = __VLS_asFunctionalComponent(__VLS_56, new __VLS_56({
    ...{ class: "mt-16" },
}));
const __VLS_58 = __VLS_57({
    ...{ class: "mt-16" },
}, ...__VLS_functionalComponentArgsRest(__VLS_57));
__VLS_59.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_59.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_60 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_61 = __VLS_asFunctionalComponent(__VLS_60, new __VLS_60({
    data: (__VLS_ctx.closureList),
}));
const __VLS_62 = __VLS_61({
    data: (__VLS_ctx.closureList),
}, ...__VLS_functionalComponentArgsRest(__VLS_61));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.closureLoading) }, null, null);
__VLS_63.slots.default;
{
    const { empty: __VLS_thisSlot } = __VLS_63.slots;
    const __VLS_64 = {}.ElEmpty;
    /** @type {[typeof __VLS_components.ElEmpty, typeof __VLS_components.elEmpty, ]} */ ;
    // @ts-ignore
    const __VLS_65 = __VLS_asFunctionalComponent(__VLS_64, new __VLS_64({
        image: (__VLS_ctx.emptyImage),
        description: "暂无结题记录",
    }));
    const __VLS_66 = __VLS_65({
        image: (__VLS_ctx.emptyImage),
        description: "暂无结题记录",
    }, ...__VLS_functionalComponentArgsRest(__VLS_65));
}
const __VLS_68 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_69 = __VLS_asFunctionalComponent(__VLS_68, new __VLS_68({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}));
const __VLS_70 = __VLS_69({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}, ...__VLS_functionalComponentArgsRest(__VLS_69));
const __VLS_72 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_73 = __VLS_asFunctionalComponent(__VLS_72, new __VLS_72({
    prop: "projectName",
    label: "项目名称",
    minWidth: "180",
}));
const __VLS_74 = __VLS_73({
    prop: "projectName",
    label: "项目名称",
    minWidth: "180",
}, ...__VLS_functionalComponentArgsRest(__VLS_73));
const __VLS_76 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_77 = __VLS_asFunctionalComponent(__VLS_76, new __VLS_76({
    prop: "finalScore",
    label: "评分",
    width: "100",
}));
const __VLS_78 = __VLS_77({
    prop: "finalScore",
    label: "评分",
    width: "100",
}, ...__VLS_functionalComponentArgsRest(__VLS_77));
const __VLS_80 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_81 = __VLS_asFunctionalComponent(__VLS_80, new __VLS_80({
    label: "状态",
    width: "120",
}));
const __VLS_82 = __VLS_81({
    label: "状态",
    width: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_81));
__VLS_83.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_83.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    (__VLS_ctx.labelReviewStatus(row.reviewStatus));
}
var __VLS_83;
const __VLS_84 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_85 = __VLS_asFunctionalComponent(__VLS_84, new __VLS_84({
    prop: "summary",
    label: "总结",
    minWidth: "220",
    showOverflowTooltip: true,
}));
const __VLS_86 = __VLS_85({
    prop: "summary",
    label: "总结",
    minWidth: "220",
    showOverflowTooltip: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_85));
const __VLS_88 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_89 = __VLS_asFunctionalComponent(__VLS_88, new __VLS_88({
    prop: "createdAt",
    label: "提交时间",
    minWidth: "170",
}));
const __VLS_90 = __VLS_89({
    prop: "createdAt",
    label: "提交时间",
    minWidth: "170",
}, ...__VLS_functionalComponentArgsRest(__VLS_89));
var __VLS_63;
var __VLS_59;
var __VLS_7;
const __VLS_92 = {}.ElTabPane;
/** @type {[typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, typeof __VLS_components.ElTabPane, typeof __VLS_components.elTabPane, ]} */ ;
// @ts-ignore
const __VLS_93 = __VLS_asFunctionalComponent(__VLS_92, new __VLS_92({
    label: "成果上传",
    name: "achievement",
}));
const __VLS_94 = __VLS_93({
    label: "成果上传",
    name: "achievement",
}, ...__VLS_functionalComponentArgsRest(__VLS_93));
__VLS_95.slots.default;
const __VLS_96 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_97 = __VLS_asFunctionalComponent(__VLS_96, new __VLS_96({}));
const __VLS_98 = __VLS_97({}, ...__VLS_functionalComponentArgsRest(__VLS_97));
__VLS_99.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_99.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_100 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_101 = __VLS_asFunctionalComponent(__VLS_100, new __VLS_100({
    model: (__VLS_ctx.achievementForm),
    labelWidth: "110px",
}));
const __VLS_102 = __VLS_101({
    model: (__VLS_ctx.achievementForm),
    labelWidth: "110px",
}, ...__VLS_functionalComponentArgsRest(__VLS_101));
__VLS_103.slots.default;
const __VLS_104 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_105 = __VLS_asFunctionalComponent(__VLS_104, new __VLS_104({
    label: "项目",
}));
const __VLS_106 = __VLS_105({
    label: "项目",
}, ...__VLS_functionalComponentArgsRest(__VLS_105));
__VLS_107.slots.default;
const __VLS_108 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_109 = __VLS_asFunctionalComponent(__VLS_108, new __VLS_108({
    modelValue: (__VLS_ctx.achievementForm.projectId),
    placeholder: "请选择项目",
}));
const __VLS_110 = __VLS_109({
    modelValue: (__VLS_ctx.achievementForm.projectId),
    placeholder: "请选择项目",
}, ...__VLS_functionalComponentArgsRest(__VLS_109));
__VLS_111.slots.default;
for (const [item] of __VLS_getVForSourceType((__VLS_ctx.projectOptions))) {
    const __VLS_112 = {}.ElOption;
    /** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
    // @ts-ignore
    const __VLS_113 = __VLS_asFunctionalComponent(__VLS_112, new __VLS_112({
        key: (item.id),
        label: (`${item.projectNo} - ${item.projectName}`),
        value: (item.id),
    }));
    const __VLS_114 = __VLS_113({
        key: (item.id),
        label: (`${item.projectNo} - ${item.projectName}`),
        value: (item.id),
    }, ...__VLS_functionalComponentArgsRest(__VLS_113));
}
var __VLS_111;
var __VLS_107;
const __VLS_116 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_117 = __VLS_asFunctionalComponent(__VLS_116, new __VLS_116({
    label: "成果类型",
}));
const __VLS_118 = __VLS_117({
    label: "成果类型",
}, ...__VLS_functionalComponentArgsRest(__VLS_117));
__VLS_119.slots.default;
const __VLS_120 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_121 = __VLS_asFunctionalComponent(__VLS_120, new __VLS_120({
    modelValue: (__VLS_ctx.achievementForm.achievementType),
    placeholder: "请选择",
}));
const __VLS_122 = __VLS_121({
    modelValue: (__VLS_ctx.achievementForm.achievementType),
    placeholder: "请选择",
}, ...__VLS_functionalComponentArgsRest(__VLS_121));
__VLS_123.slots.default;
const __VLS_124 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_125 = __VLS_asFunctionalComponent(__VLS_124, new __VLS_124({
    label: "论文",
    value: "PAPER",
}));
const __VLS_126 = __VLS_125({
    label: "论文",
    value: "PAPER",
}, ...__VLS_functionalComponentArgsRest(__VLS_125));
const __VLS_128 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_129 = __VLS_asFunctionalComponent(__VLS_128, new __VLS_128({
    label: "专利",
    value: "PATENT",
}));
const __VLS_130 = __VLS_129({
    label: "专利",
    value: "PATENT",
}, ...__VLS_functionalComponentArgsRest(__VLS_129));
const __VLS_132 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_133 = __VLS_asFunctionalComponent(__VLS_132, new __VLS_132({
    label: "软件著作权",
    value: "SOFTWARE",
}));
const __VLS_134 = __VLS_133({
    label: "软件著作权",
    value: "SOFTWARE",
}, ...__VLS_functionalComponentArgsRest(__VLS_133));
const __VLS_136 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_137 = __VLS_asFunctionalComponent(__VLS_136, new __VLS_136({
    label: "获奖",
    value: "AWARD",
}));
const __VLS_138 = __VLS_137({
    label: "获奖",
    value: "AWARD",
}, ...__VLS_functionalComponentArgsRest(__VLS_137));
const __VLS_140 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_141 = __VLS_asFunctionalComponent(__VLS_140, new __VLS_140({
    label: "其他",
    value: "OTHER",
}));
const __VLS_142 = __VLS_141({
    label: "其他",
    value: "OTHER",
}, ...__VLS_functionalComponentArgsRest(__VLS_141));
var __VLS_123;
var __VLS_119;
const __VLS_144 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_145 = __VLS_asFunctionalComponent(__VLS_144, new __VLS_144({
    label: "成果标题",
}));
const __VLS_146 = __VLS_145({
    label: "成果标题",
}, ...__VLS_functionalComponentArgsRest(__VLS_145));
__VLS_147.slots.default;
const __VLS_148 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_149 = __VLS_asFunctionalComponent(__VLS_148, new __VLS_148({
    modelValue: (__VLS_ctx.achievementForm.title),
}));
const __VLS_150 = __VLS_149({
    modelValue: (__VLS_ctx.achievementForm.title),
}, ...__VLS_functionalComponentArgsRest(__VLS_149));
var __VLS_147;
const __VLS_152 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_153 = __VLS_asFunctionalComponent(__VLS_152, new __VLS_152({
    label: "成果描述",
}));
const __VLS_154 = __VLS_153({
    label: "成果描述",
}, ...__VLS_functionalComponentArgsRest(__VLS_153));
__VLS_155.slots.default;
const __VLS_156 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_157 = __VLS_asFunctionalComponent(__VLS_156, new __VLS_156({
    modelValue: (__VLS_ctx.achievementForm.description),
    type: "textarea",
    rows: (3),
}));
const __VLS_158 = __VLS_157({
    modelValue: (__VLS_ctx.achievementForm.description),
    type: "textarea",
    rows: (3),
}, ...__VLS_functionalComponentArgsRest(__VLS_157));
var __VLS_155;
const __VLS_160 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_161 = __VLS_asFunctionalComponent(__VLS_160, new __VLS_160({
    label: "附件路径",
}));
const __VLS_162 = __VLS_161({
    label: "附件路径",
}, ...__VLS_functionalComponentArgsRest(__VLS_161));
__VLS_163.slots.default;
/** @type {[typeof AttachmentUpload, ]} */ ;
// @ts-ignore
const __VLS_164 = __VLS_asFunctionalComponent(AttachmentUpload, new AttachmentUpload({
    modelValue: (__VLS_ctx.achievementForm.filePath),
    module: "project-achievement",
}));
const __VLS_165 = __VLS_164({
    modelValue: (__VLS_ctx.achievementForm.filePath),
    module: "project-achievement",
}, ...__VLS_functionalComponentArgsRest(__VLS_164));
var __VLS_163;
const __VLS_167 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_168 = __VLS_asFunctionalComponent(__VLS_167, new __VLS_167({}));
const __VLS_169 = __VLS_168({}, ...__VLS_functionalComponentArgsRest(__VLS_168));
__VLS_170.slots.default;
const __VLS_171 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_172 = __VLS_asFunctionalComponent(__VLS_171, new __VLS_171({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitLoading),
}));
const __VLS_173 = __VLS_172({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitLoading),
}, ...__VLS_functionalComponentArgsRest(__VLS_172));
let __VLS_175;
let __VLS_176;
let __VLS_177;
const __VLS_178 = {
    onClick: (__VLS_ctx.submitAchievement)
};
__VLS_174.slots.default;
var __VLS_174;
var __VLS_170;
var __VLS_103;
var __VLS_99;
const __VLS_179 = {}.ElCard;
/** @type {[typeof __VLS_components.ElCard, typeof __VLS_components.elCard, typeof __VLS_components.ElCard, typeof __VLS_components.elCard, ]} */ ;
// @ts-ignore
const __VLS_180 = __VLS_asFunctionalComponent(__VLS_179, new __VLS_179({
    ...{ class: "mt-16" },
}));
const __VLS_181 = __VLS_180({
    ...{ class: "mt-16" },
}, ...__VLS_functionalComponentArgsRest(__VLS_180));
__VLS_182.slots.default;
{
    const { header: __VLS_thisSlot } = __VLS_182.slots;
    __VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({
        ...{ class: "module-title" },
    });
}
const __VLS_183 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_184 = __VLS_asFunctionalComponent(__VLS_183, new __VLS_183({
    data: (__VLS_ctx.achievementList),
}));
const __VLS_185 = __VLS_184({
    data: (__VLS_ctx.achievementList),
}, ...__VLS_functionalComponentArgsRest(__VLS_184));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.achievementLoading) }, null, null);
__VLS_186.slots.default;
{
    const { empty: __VLS_thisSlot } = __VLS_186.slots;
    const __VLS_187 = {}.ElEmpty;
    /** @type {[typeof __VLS_components.ElEmpty, typeof __VLS_components.elEmpty, ]} */ ;
    // @ts-ignore
    const __VLS_188 = __VLS_asFunctionalComponent(__VLS_187, new __VLS_187({
        image: (__VLS_ctx.emptyImage),
        description: "暂无成果记录",
    }));
    const __VLS_189 = __VLS_188({
        image: (__VLS_ctx.emptyImage),
        description: "暂无成果记录",
    }, ...__VLS_functionalComponentArgsRest(__VLS_188));
}
const __VLS_191 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_192 = __VLS_asFunctionalComponent(__VLS_191, new __VLS_191({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}));
const __VLS_193 = __VLS_192({
    prop: "projectNo",
    label: "项目编号",
    minWidth: "130",
}, ...__VLS_functionalComponentArgsRest(__VLS_192));
const __VLS_195 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_196 = __VLS_asFunctionalComponent(__VLS_195, new __VLS_195({
    prop: "projectName",
    label: "项目名称",
    minWidth: "170",
}));
const __VLS_197 = __VLS_196({
    prop: "projectName",
    label: "项目名称",
    minWidth: "170",
}, ...__VLS_functionalComponentArgsRest(__VLS_196));
const __VLS_199 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_200 = __VLS_asFunctionalComponent(__VLS_199, new __VLS_199({
    label: "成果类型",
    width: "120",
}));
const __VLS_201 = __VLS_200({
    label: "成果类型",
    width: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_200));
__VLS_202.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_202.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    (__VLS_ctx.labelAchievementType(row.achievementType));
}
var __VLS_202;
const __VLS_203 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_204 = __VLS_asFunctionalComponent(__VLS_203, new __VLS_203({
    prop: "title",
    label: "标题",
    minWidth: "180",
    showOverflowTooltip: true,
}));
const __VLS_205 = __VLS_204({
    prop: "title",
    label: "标题",
    minWidth: "180",
    showOverflowTooltip: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_204));
const __VLS_207 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_208 = __VLS_asFunctionalComponent(__VLS_207, new __VLS_207({
    prop: "description",
    label: "描述",
    minWidth: "220",
    showOverflowTooltip: true,
}));
const __VLS_209 = __VLS_208({
    prop: "description",
    label: "描述",
    minWidth: "220",
    showOverflowTooltip: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_208));
const __VLS_211 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_212 = __VLS_asFunctionalComponent(__VLS_211, new __VLS_211({
    prop: "createdAt",
    label: "上传时间",
    minWidth: "170",
}));
const __VLS_213 = __VLS_212({
    prop: "createdAt",
    label: "上传时间",
    minWidth: "170",
}, ...__VLS_functionalComponentArgsRest(__VLS_212));
var __VLS_186;
var __VLS_182;
var __VLS_95;
var __VLS_3;
/** @type {__VLS_StyleScopedClasses['student-project-closure-page']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['mt-16']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['mt-16']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            emptyImage: emptyImage,
            AttachmentUpload: AttachmentUpload,
            labelAchievementType: labelAchievementType,
            labelReviewStatus: labelReviewStatus,
            activeTab: activeTab,
            submitLoading: submitLoading,
            closureLoading: closureLoading,
            achievementLoading: achievementLoading,
            projectOptions: projectOptions,
            closureList: closureList,
            achievementList: achievementList,
            closureForm: closureForm,
            achievementForm: achievementForm,
            submitClosure: submitClosure,
            submitAchievement: submitAchievement,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
