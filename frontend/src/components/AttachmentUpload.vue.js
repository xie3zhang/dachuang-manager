import { ref } from 'vue';
import { ElMessage } from 'element-plus';
import { uploadAttachmentApi } from '@/api/upload';
const props = withDefaults(defineProps(), {
    modelValue: '',
    module: 'common',
    accept: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt,.png,.jpg,.jpeg',
    maxSizeMB: 50
});
const emit = defineEmits();
const uploading = ref(false);
const beforeUpload = (file) => {
    const maxSize = props.maxSizeMB * 1024 * 1024;
    if (file.size > maxSize) {
        ElMessage.error(`文件大小不能超过 ${props.maxSizeMB}MB`);
        return false;
    }
    return true;
};
const handleUpload = async (options) => {
    try {
        uploading.value = true;
        const { data } = await uploadAttachmentApi(options.file, props.module);
        if (data.code !== 200 || !data.data) {
            ElMessage.error(data.message || '上传失败');
            options.onError(new Error(data.message || '上传失败'));
            return;
        }
        emit('update:modelValue', data.data.path);
        ElMessage.success('附件上传成功');
        options.onSuccess(data.data);
    }
    catch (_error) {
        ElMessage.error('附件上传失败');
        options.onError(new Error('upload error'));
    }
    finally {
        uploading.value = false;
    }
};
const clearFile = () => {
    emit('update:modelValue', '');
};
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_withDefaultsArg = (function (t) { return t; })({
    modelValue: '',
    module: 'common',
    accept: '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.rar,.txt,.png,.jpg,.jpeg',
    maxSizeMB: 50
});
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "attachment-upload" },
});
const __VLS_0 = {}.ElUpload;
/** @type {[typeof __VLS_components.ElUpload, typeof __VLS_components.elUpload, typeof __VLS_components.ElUpload, typeof __VLS_components.elUpload, ]} */ ;
// @ts-ignore
const __VLS_1 = __VLS_asFunctionalComponent(__VLS_0, new __VLS_0({
    ...{ class: "uploader" },
    showFileList: (false),
    accept: (__VLS_ctx.accept),
    beforeUpload: (__VLS_ctx.beforeUpload),
    httpRequest: (__VLS_ctx.handleUpload),
}));
const __VLS_2 = __VLS_1({
    ...{ class: "uploader" },
    showFileList: (false),
    accept: (__VLS_ctx.accept),
    beforeUpload: (__VLS_ctx.beforeUpload),
    httpRequest: (__VLS_ctx.handleUpload),
}, ...__VLS_functionalComponentArgsRest(__VLS_1));
__VLS_3.slots.default;
const __VLS_4 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_5 = __VLS_asFunctionalComponent(__VLS_4, new __VLS_4({
    type: "primary",
    plain: true,
    loading: (__VLS_ctx.uploading),
}));
const __VLS_6 = __VLS_5({
    type: "primary",
    plain: true,
    loading: (__VLS_ctx.uploading),
}, ...__VLS_functionalComponentArgsRest(__VLS_5));
__VLS_7.slots.default;
var __VLS_7;
var __VLS_3;
if (__VLS_ctx.modelValue) {
    const __VLS_8 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_9 = __VLS_asFunctionalComponent(__VLS_8, new __VLS_8({
        ...{ 'onClick': {} },
        link: true,
        type: "danger",
    }));
    const __VLS_10 = __VLS_9({
        ...{ 'onClick': {} },
        link: true,
        type: "danger",
    }, ...__VLS_functionalComponentArgsRest(__VLS_9));
    let __VLS_12;
    let __VLS_13;
    let __VLS_14;
    const __VLS_15 = {
        onClick: (__VLS_ctx.clearFile)
    };
    __VLS_11.slots.default;
    var __VLS_11;
}
const __VLS_16 = {}.ElText;
/** @type {[typeof __VLS_components.ElText, typeof __VLS_components.elText, typeof __VLS_components.ElText, typeof __VLS_components.elText, ]} */ ;
// @ts-ignore
const __VLS_17 = __VLS_asFunctionalComponent(__VLS_16, new __VLS_16({
    ...{ class: "file-path" },
}));
const __VLS_18 = __VLS_17({
    ...{ class: "file-path" },
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
__VLS_19.slots.default;
(__VLS_ctx.modelValue || '未上传附件');
var __VLS_19;
/** @type {__VLS_StyleScopedClasses['attachment-upload']} */ ;
/** @type {__VLS_StyleScopedClasses['uploader']} */ ;
/** @type {__VLS_StyleScopedClasses['file-path']} */ ;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            uploading: uploading,
            beforeUpload: beforeUpload,
            handleUpload: handleUpload,
            clearFile: clearFile,
        };
    },
    __typeEmits: {},
    __typeProps: {},
    props: {},
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
    __typeEmits: {},
    __typeProps: {},
    props: {},
});
; /* PartiallyEnd: #4569/main.vue */
