import { computed, onMounted, reactive, ref } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import { createProjectApplyApi, studentProjectDetailApi, updateProjectApplyApi } from '@/api/project';
import AttachmentUpload from '@/components/AttachmentUpload.vue';
const route = useRoute();
const router = useRouter();
const formRef = ref();
const submitting = ref(false);
const loading = ref(false);
const editId = computed(() => {
    const id = Number(route.query.id);
    return Number.isFinite(id) && id > 0 ? id : 0;
});
const isEdit = computed(() => editId.value > 0);
const form = reactive({
    projectName: '',
    levelCode: '',
    disciplineCode: '',
    collegeName: '',
    startDate: '',
    endDate: '',
    budget: 0,
    applyContent: '',
    innovationPoint: '',
    expectedResult: '',
    filePath: ''
});
const rules = {
    projectName: [{ required: true, message: '请输入项目名称', trigger: 'blur' }],
    levelCode: [{ required: true, message: '请选择项目级别', trigger: 'change' }],
    disciplineCode: [{ required: true, message: '请输入学科方向', trigger: 'blur' }],
    collegeName: [{ required: true, message: '请输入学院', trigger: 'blur' }],
    startDate: [{ required: true, message: '请选择开始日期', trigger: 'change' }],
    endDate: [{ required: true, message: '请选择结束日期', trigger: 'change' }],
    budget: [{ required: true, message: '请输入预算', trigger: 'change' }]
};
const goList = () => {
    void router.push('/student/project/list');
};
const loadDetail = async () => {
    if (!isEdit.value)
        return;
    try {
        loading.value = true;
        const { data } = await studentProjectDetailApi(editId.value);
        if (data.code !== 200 || !data.data) {
            ElMessage.error(data.message || '加载详情失败');
            return;
        }
        const detail = data.data;
        form.projectName = detail.project.projectName || '';
        form.levelCode = detail.project.levelCode || '';
        form.disciplineCode = detail.project.disciplineCode || '';
        form.collegeName = detail.project.collegeName || '';
        form.startDate = detail.project.startDate || '';
        form.endDate = detail.project.endDate || '';
        form.budget = Number(detail.project.budget || 0);
        form.applyContent = detail.applyContent || '';
        form.innovationPoint = detail.innovationPoint || '';
        form.expectedResult = detail.expectedResult || '';
        form.filePath = detail.filePath || '';
    }
    catch (_error) {
        ElMessage.error('加载详情失败');
    }
    finally {
        loading.value = false;
    }
};
const submit = async () => {
    if (!formRef.value)
        return;
    const valid = await formRef.value.validate().catch(() => false);
    if (!valid)
        return;
    if (form.endDate < form.startDate) {
        ElMessage.error('结束日期不能早于开始日期');
        return;
    }
    try {
        submitting.value = true;
        const resp = isEdit.value
            ? await updateProjectApplyApi(editId.value, form)
            : await createProjectApplyApi(form);
        if (resp.data.code !== 200) {
            ElMessage.error(resp.data.message || '提交失败');
            return;
        }
        ElMessage.success('提交成功');
        goList();
    }
    catch (_error) {
        ElMessage.error('提交失败');
    }
    finally {
        submitting.value = false;
    }
};
onMounted(() => {
    void loadDetail();
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "student-project-apply-page" },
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
    (__VLS_ctx.isEdit ? '编辑项目申报' : '新建项目申报');
    const __VLS_4 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_5 = __VLS_asFunctionalComponent(__VLS_4, new __VLS_4({
        ...{ 'onClick': {} },
    }));
    const __VLS_6 = __VLS_5({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_5));
    let __VLS_8;
    let __VLS_9;
    let __VLS_10;
    const __VLS_11 = {
        onClick: (__VLS_ctx.goList)
    };
    __VLS_7.slots.default;
    var __VLS_7;
}
const __VLS_12 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_13 = __VLS_asFunctionalComponent(__VLS_12, new __VLS_12({
    ref: "formRef",
    model: (__VLS_ctx.form),
    rules: (__VLS_ctx.rules),
    labelWidth: "110px",
}));
const __VLS_14 = __VLS_13({
    ref: "formRef",
    model: (__VLS_ctx.form),
    rules: (__VLS_ctx.rules),
    labelWidth: "110px",
}, ...__VLS_functionalComponentArgsRest(__VLS_13));
/** @type {typeof __VLS_ctx.formRef} */ ;
var __VLS_16 = {};
__VLS_15.slots.default;
const __VLS_18 = {}.ElRow;
/** @type {[typeof __VLS_components.ElRow, typeof __VLS_components.elRow, typeof __VLS_components.ElRow, typeof __VLS_components.elRow, ]} */ ;
// @ts-ignore
const __VLS_19 = __VLS_asFunctionalComponent(__VLS_18, new __VLS_18({
    gutter: (16),
}));
const __VLS_20 = __VLS_19({
    gutter: (16),
}, ...__VLS_functionalComponentArgsRest(__VLS_19));
__VLS_21.slots.default;
const __VLS_22 = {}.ElCol;
/** @type {[typeof __VLS_components.ElCol, typeof __VLS_components.elCol, typeof __VLS_components.ElCol, typeof __VLS_components.elCol, ]} */ ;
// @ts-ignore
const __VLS_23 = __VLS_asFunctionalComponent(__VLS_22, new __VLS_22({
    span: (12),
}));
const __VLS_24 = __VLS_23({
    span: (12),
}, ...__VLS_functionalComponentArgsRest(__VLS_23));
__VLS_25.slots.default;
const __VLS_26 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_27 = __VLS_asFunctionalComponent(__VLS_26, new __VLS_26({
    label: "项目名称",
    prop: "projectName",
}));
const __VLS_28 = __VLS_27({
    label: "项目名称",
    prop: "projectName",
}, ...__VLS_functionalComponentArgsRest(__VLS_27));
__VLS_29.slots.default;
const __VLS_30 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_31 = __VLS_asFunctionalComponent(__VLS_30, new __VLS_30({
    modelValue: (__VLS_ctx.form.projectName),
}));
const __VLS_32 = __VLS_31({
    modelValue: (__VLS_ctx.form.projectName),
}, ...__VLS_functionalComponentArgsRest(__VLS_31));
var __VLS_29;
var __VLS_25;
const __VLS_34 = {}.ElCol;
/** @type {[typeof __VLS_components.ElCol, typeof __VLS_components.elCol, typeof __VLS_components.ElCol, typeof __VLS_components.elCol, ]} */ ;
// @ts-ignore
const __VLS_35 = __VLS_asFunctionalComponent(__VLS_34, new __VLS_34({
    span: (12),
}));
const __VLS_36 = __VLS_35({
    span: (12),
}, ...__VLS_functionalComponentArgsRest(__VLS_35));
__VLS_37.slots.default;
const __VLS_38 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_39 = __VLS_asFunctionalComponent(__VLS_38, new __VLS_38({
    label: "项目级别",
    prop: "levelCode",
}));
const __VLS_40 = __VLS_39({
    label: "项目级别",
    prop: "levelCode",
}, ...__VLS_functionalComponentArgsRest(__VLS_39));
__VLS_41.slots.default;
const __VLS_42 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_43 = __VLS_asFunctionalComponent(__VLS_42, new __VLS_42({
    modelValue: (__VLS_ctx.form.levelCode),
    placeholder: "请选择",
}));
const __VLS_44 = __VLS_43({
    modelValue: (__VLS_ctx.form.levelCode),
    placeholder: "请选择",
}, ...__VLS_functionalComponentArgsRest(__VLS_43));
__VLS_45.slots.default;
const __VLS_46 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_47 = __VLS_asFunctionalComponent(__VLS_46, new __VLS_46({
    label: "校级",
    value: "SCHOOL",
}));
const __VLS_48 = __VLS_47({
    label: "校级",
    value: "SCHOOL",
}, ...__VLS_functionalComponentArgsRest(__VLS_47));
const __VLS_50 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_51 = __VLS_asFunctionalComponent(__VLS_50, new __VLS_50({
    label: "省级",
    value: "PROVINCE",
}));
const __VLS_52 = __VLS_51({
    label: "省级",
    value: "PROVINCE",
}, ...__VLS_functionalComponentArgsRest(__VLS_51));
const __VLS_54 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_55 = __VLS_asFunctionalComponent(__VLS_54, new __VLS_54({
    label: "国家级",
    value: "NATIONAL",
}));
const __VLS_56 = __VLS_55({
    label: "国家级",
    value: "NATIONAL",
}, ...__VLS_functionalComponentArgsRest(__VLS_55));
var __VLS_45;
var __VLS_41;
var __VLS_37;
var __VLS_21;
const __VLS_58 = {}.ElRow;
/** @type {[typeof __VLS_components.ElRow, typeof __VLS_components.elRow, typeof __VLS_components.ElRow, typeof __VLS_components.elRow, ]} */ ;
// @ts-ignore
const __VLS_59 = __VLS_asFunctionalComponent(__VLS_58, new __VLS_58({
    gutter: (16),
}));
const __VLS_60 = __VLS_59({
    gutter: (16),
}, ...__VLS_functionalComponentArgsRest(__VLS_59));
__VLS_61.slots.default;
const __VLS_62 = {}.ElCol;
/** @type {[typeof __VLS_components.ElCol, typeof __VLS_components.elCol, typeof __VLS_components.ElCol, typeof __VLS_components.elCol, ]} */ ;
// @ts-ignore
const __VLS_63 = __VLS_asFunctionalComponent(__VLS_62, new __VLS_62({
    span: (12),
}));
const __VLS_64 = __VLS_63({
    span: (12),
}, ...__VLS_functionalComponentArgsRest(__VLS_63));
__VLS_65.slots.default;
const __VLS_66 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_67 = __VLS_asFunctionalComponent(__VLS_66, new __VLS_66({
    label: "学科方向",
    prop: "disciplineCode",
}));
const __VLS_68 = __VLS_67({
    label: "学科方向",
    prop: "disciplineCode",
}, ...__VLS_functionalComponentArgsRest(__VLS_67));
__VLS_69.slots.default;
const __VLS_70 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_71 = __VLS_asFunctionalComponent(__VLS_70, new __VLS_70({
    modelValue: (__VLS_ctx.form.disciplineCode),
}));
const __VLS_72 = __VLS_71({
    modelValue: (__VLS_ctx.form.disciplineCode),
}, ...__VLS_functionalComponentArgsRest(__VLS_71));
var __VLS_69;
var __VLS_65;
const __VLS_74 = {}.ElCol;
/** @type {[typeof __VLS_components.ElCol, typeof __VLS_components.elCol, typeof __VLS_components.ElCol, typeof __VLS_components.elCol, ]} */ ;
// @ts-ignore
const __VLS_75 = __VLS_asFunctionalComponent(__VLS_74, new __VLS_74({
    span: (12),
}));
const __VLS_76 = __VLS_75({
    span: (12),
}, ...__VLS_functionalComponentArgsRest(__VLS_75));
__VLS_77.slots.default;
const __VLS_78 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_79 = __VLS_asFunctionalComponent(__VLS_78, new __VLS_78({
    label: "学院",
    prop: "collegeName",
}));
const __VLS_80 = __VLS_79({
    label: "学院",
    prop: "collegeName",
}, ...__VLS_functionalComponentArgsRest(__VLS_79));
__VLS_81.slots.default;
const __VLS_82 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_83 = __VLS_asFunctionalComponent(__VLS_82, new __VLS_82({
    modelValue: (__VLS_ctx.form.collegeName),
}));
const __VLS_84 = __VLS_83({
    modelValue: (__VLS_ctx.form.collegeName),
}, ...__VLS_functionalComponentArgsRest(__VLS_83));
var __VLS_81;
var __VLS_77;
var __VLS_61;
const __VLS_86 = {}.ElRow;
/** @type {[typeof __VLS_components.ElRow, typeof __VLS_components.elRow, typeof __VLS_components.ElRow, typeof __VLS_components.elRow, ]} */ ;
// @ts-ignore
const __VLS_87 = __VLS_asFunctionalComponent(__VLS_86, new __VLS_86({
    gutter: (16),
}));
const __VLS_88 = __VLS_87({
    gutter: (16),
}, ...__VLS_functionalComponentArgsRest(__VLS_87));
__VLS_89.slots.default;
const __VLS_90 = {}.ElCol;
/** @type {[typeof __VLS_components.ElCol, typeof __VLS_components.elCol, typeof __VLS_components.ElCol, typeof __VLS_components.elCol, ]} */ ;
// @ts-ignore
const __VLS_91 = __VLS_asFunctionalComponent(__VLS_90, new __VLS_90({
    span: (12),
}));
const __VLS_92 = __VLS_91({
    span: (12),
}, ...__VLS_functionalComponentArgsRest(__VLS_91));
__VLS_93.slots.default;
const __VLS_94 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_95 = __VLS_asFunctionalComponent(__VLS_94, new __VLS_94({
    label: "开始日期",
    prop: "startDate",
}));
const __VLS_96 = __VLS_95({
    label: "开始日期",
    prop: "startDate",
}, ...__VLS_functionalComponentArgsRest(__VLS_95));
__VLS_97.slots.default;
const __VLS_98 = {}.ElDatePicker;
/** @type {[typeof __VLS_components.ElDatePicker, typeof __VLS_components.elDatePicker, ]} */ ;
// @ts-ignore
const __VLS_99 = __VLS_asFunctionalComponent(__VLS_98, new __VLS_98({
    modelValue: (__VLS_ctx.form.startDate),
    type: "date",
    valueFormat: "YYYY-MM-DD",
}));
const __VLS_100 = __VLS_99({
    modelValue: (__VLS_ctx.form.startDate),
    type: "date",
    valueFormat: "YYYY-MM-DD",
}, ...__VLS_functionalComponentArgsRest(__VLS_99));
var __VLS_97;
var __VLS_93;
const __VLS_102 = {}.ElCol;
/** @type {[typeof __VLS_components.ElCol, typeof __VLS_components.elCol, typeof __VLS_components.ElCol, typeof __VLS_components.elCol, ]} */ ;
// @ts-ignore
const __VLS_103 = __VLS_asFunctionalComponent(__VLS_102, new __VLS_102({
    span: (12),
}));
const __VLS_104 = __VLS_103({
    span: (12),
}, ...__VLS_functionalComponentArgsRest(__VLS_103));
__VLS_105.slots.default;
const __VLS_106 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_107 = __VLS_asFunctionalComponent(__VLS_106, new __VLS_106({
    label: "结束日期",
    prop: "endDate",
}));
const __VLS_108 = __VLS_107({
    label: "结束日期",
    prop: "endDate",
}, ...__VLS_functionalComponentArgsRest(__VLS_107));
__VLS_109.slots.default;
const __VLS_110 = {}.ElDatePicker;
/** @type {[typeof __VLS_components.ElDatePicker, typeof __VLS_components.elDatePicker, ]} */ ;
// @ts-ignore
const __VLS_111 = __VLS_asFunctionalComponent(__VLS_110, new __VLS_110({
    modelValue: (__VLS_ctx.form.endDate),
    type: "date",
    valueFormat: "YYYY-MM-DD",
}));
const __VLS_112 = __VLS_111({
    modelValue: (__VLS_ctx.form.endDate),
    type: "date",
    valueFormat: "YYYY-MM-DD",
}, ...__VLS_functionalComponentArgsRest(__VLS_111));
var __VLS_109;
var __VLS_105;
var __VLS_89;
const __VLS_114 = {}.ElRow;
/** @type {[typeof __VLS_components.ElRow, typeof __VLS_components.elRow, typeof __VLS_components.ElRow, typeof __VLS_components.elRow, ]} */ ;
// @ts-ignore
const __VLS_115 = __VLS_asFunctionalComponent(__VLS_114, new __VLS_114({
    gutter: (16),
}));
const __VLS_116 = __VLS_115({
    gutter: (16),
}, ...__VLS_functionalComponentArgsRest(__VLS_115));
__VLS_117.slots.default;
const __VLS_118 = {}.ElCol;
/** @type {[typeof __VLS_components.ElCol, typeof __VLS_components.elCol, typeof __VLS_components.ElCol, typeof __VLS_components.elCol, ]} */ ;
// @ts-ignore
const __VLS_119 = __VLS_asFunctionalComponent(__VLS_118, new __VLS_118({
    span: (12),
}));
const __VLS_120 = __VLS_119({
    span: (12),
}, ...__VLS_functionalComponentArgsRest(__VLS_119));
__VLS_121.slots.default;
const __VLS_122 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_123 = __VLS_asFunctionalComponent(__VLS_122, new __VLS_122({
    label: "预算(元)",
    prop: "budget",
}));
const __VLS_124 = __VLS_123({
    label: "预算(元)",
    prop: "budget",
}, ...__VLS_functionalComponentArgsRest(__VLS_123));
__VLS_125.slots.default;
const __VLS_126 = {}.ElInputNumber;
/** @type {[typeof __VLS_components.ElInputNumber, typeof __VLS_components.elInputNumber, ]} */ ;
// @ts-ignore
const __VLS_127 = __VLS_asFunctionalComponent(__VLS_126, new __VLS_126({
    modelValue: (__VLS_ctx.form.budget),
    min: (0),
    precision: (2),
    step: (1000),
}));
const __VLS_128 = __VLS_127({
    modelValue: (__VLS_ctx.form.budget),
    min: (0),
    precision: (2),
    step: (1000),
}, ...__VLS_functionalComponentArgsRest(__VLS_127));
var __VLS_125;
var __VLS_121;
const __VLS_130 = {}.ElCol;
/** @type {[typeof __VLS_components.ElCol, typeof __VLS_components.elCol, typeof __VLS_components.ElCol, typeof __VLS_components.elCol, ]} */ ;
// @ts-ignore
const __VLS_131 = __VLS_asFunctionalComponent(__VLS_130, new __VLS_130({
    span: (12),
}));
const __VLS_132 = __VLS_131({
    span: (12),
}, ...__VLS_functionalComponentArgsRest(__VLS_131));
__VLS_133.slots.default;
const __VLS_134 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_135 = __VLS_asFunctionalComponent(__VLS_134, new __VLS_134({
    label: "附件路径",
}));
const __VLS_136 = __VLS_135({
    label: "附件路径",
}, ...__VLS_functionalComponentArgsRest(__VLS_135));
__VLS_137.slots.default;
/** @type {[typeof AttachmentUpload, ]} */ ;
// @ts-ignore
const __VLS_138 = __VLS_asFunctionalComponent(AttachmentUpload, new AttachmentUpload({
    modelValue: (__VLS_ctx.form.filePath),
    module: "project-apply",
}));
const __VLS_139 = __VLS_138({
    modelValue: (__VLS_ctx.form.filePath),
    module: "project-apply",
}, ...__VLS_functionalComponentArgsRest(__VLS_138));
var __VLS_137;
var __VLS_133;
var __VLS_117;
const __VLS_141 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_142 = __VLS_asFunctionalComponent(__VLS_141, new __VLS_141({
    label: "申报内容",
}));
const __VLS_143 = __VLS_142({
    label: "申报内容",
}, ...__VLS_functionalComponentArgsRest(__VLS_142));
__VLS_144.slots.default;
const __VLS_145 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_146 = __VLS_asFunctionalComponent(__VLS_145, new __VLS_145({
    modelValue: (__VLS_ctx.form.applyContent),
    type: "textarea",
    rows: (4),
}));
const __VLS_147 = __VLS_146({
    modelValue: (__VLS_ctx.form.applyContent),
    type: "textarea",
    rows: (4),
}, ...__VLS_functionalComponentArgsRest(__VLS_146));
var __VLS_144;
const __VLS_149 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_150 = __VLS_asFunctionalComponent(__VLS_149, new __VLS_149({
    label: "创新点",
}));
const __VLS_151 = __VLS_150({
    label: "创新点",
}, ...__VLS_functionalComponentArgsRest(__VLS_150));
__VLS_152.slots.default;
const __VLS_153 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_154 = __VLS_asFunctionalComponent(__VLS_153, new __VLS_153({
    modelValue: (__VLS_ctx.form.innovationPoint),
    type: "textarea",
    rows: (3),
}));
const __VLS_155 = __VLS_154({
    modelValue: (__VLS_ctx.form.innovationPoint),
    type: "textarea",
    rows: (3),
}, ...__VLS_functionalComponentArgsRest(__VLS_154));
var __VLS_152;
const __VLS_157 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_158 = __VLS_asFunctionalComponent(__VLS_157, new __VLS_157({
    label: "预期成果",
}));
const __VLS_159 = __VLS_158({
    label: "预期成果",
}, ...__VLS_functionalComponentArgsRest(__VLS_158));
__VLS_160.slots.default;
const __VLS_161 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_162 = __VLS_asFunctionalComponent(__VLS_161, new __VLS_161({
    modelValue: (__VLS_ctx.form.expectedResult),
    type: "textarea",
    rows: (3),
}));
const __VLS_163 = __VLS_162({
    modelValue: (__VLS_ctx.form.expectedResult),
    type: "textarea",
    rows: (3),
}, ...__VLS_functionalComponentArgsRest(__VLS_162));
var __VLS_160;
const __VLS_165 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_166 = __VLS_asFunctionalComponent(__VLS_165, new __VLS_165({}));
const __VLS_167 = __VLS_166({}, ...__VLS_functionalComponentArgsRest(__VLS_166));
__VLS_168.slots.default;
const __VLS_169 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_170 = __VLS_asFunctionalComponent(__VLS_169, new __VLS_169({
    ...{ 'onClick': {} },
}));
const __VLS_171 = __VLS_170({
    ...{ 'onClick': {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_170));
let __VLS_173;
let __VLS_174;
let __VLS_175;
const __VLS_176 = {
    onClick: (__VLS_ctx.goList)
};
__VLS_172.slots.default;
var __VLS_172;
const __VLS_177 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_178 = __VLS_asFunctionalComponent(__VLS_177, new __VLS_177({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitting),
}));
const __VLS_179 = __VLS_178({
    ...{ 'onClick': {} },
    type: "primary",
    loading: (__VLS_ctx.submitting),
}, ...__VLS_functionalComponentArgsRest(__VLS_178));
let __VLS_181;
let __VLS_182;
let __VLS_183;
const __VLS_184 = {
    onClick: (__VLS_ctx.submit)
};
__VLS_180.slots.default;
var __VLS_180;
var __VLS_168;
var __VLS_15;
var __VLS_3;
/** @type {__VLS_StyleScopedClasses['student-project-apply-page']} */ ;
/** @type {__VLS_StyleScopedClasses['header-row']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
// @ts-ignore
var __VLS_17 = __VLS_16;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            AttachmentUpload: AttachmentUpload,
            formRef: formRef,
            submitting: submitting,
            isEdit: isEdit,
            form: form,
            rules: rules,
            goList: goList,
            submit: submit,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
