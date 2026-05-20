import { onMounted, reactive, ref } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { assignAdminUserRoleApi, createAdminUserApi, deleteAdminUserApi, pageAdminUsersApi, updateAdminUserApi } from '@/api/admin-user';
const loading = ref(false);
const submitLoading = ref(false);
const total = ref(0);
const tableData = ref([]);
const userFormRef = ref();
const roleLabelMap = {
    student: '学生',
    teacher: '教师',
    admin: '管理员'
};
const roleTagType = {
    student: 'success',
    teacher: 'warning',
    admin: 'danger'
};
const getRoleLabel = (roleCode) => roleLabelMap[roleCode];
const getRoleTagType = (roleCode) => roleTagType[roleCode];
const query = reactive({
    page: 1,
    size: 10,
    keyword: '',
    roleCode: '',
    status: undefined
});
const userDialog = reactive({
    visible: false,
    mode: 'create',
    editId: 0,
    form: {
        username: '',
        password: '',
        realName: '',
        email: '',
        phone: '',
        roleCode: 'student',
        status: 1
    }
});
const roleDialog = reactive({
    visible: false,
    userId: 0,
    username: '',
    roleCode: 'student'
});
const userRules = {
    username: [{ required: true, message: '请输入用户名', trigger: 'blur' }],
    password: [{ validator: validatePassword, trigger: 'blur' }],
    roleCode: [{ required: true, message: '请选择角色', trigger: 'change' }]
};
function validatePassword(_rule, value, callback) {
    if (userDialog.mode === 'create' && !value) {
        callback(new Error('请输入密码'));
        return;
    }
    if (value && value.length < 6) {
        callback(new Error('密码至少6位'));
        return;
    }
    callback();
}
const loadUsers = async () => {
    try {
        loading.value = true;
        const { data } = await pageAdminUsersApi({
            page: query.page,
            size: query.size,
            keyword: query.keyword || undefined,
            roleCode: query.roleCode || undefined,
            status: query.status
        });
        if (data.code !== 200) {
            ElMessage.error(data.message || '查询失败');
            return;
        }
        tableData.value = data.data.list || [];
        total.value = data.data.total || 0;
    }
    catch (_error) {
        ElMessage.error('查询失败');
    }
    finally {
        loading.value = false;
    }
};
const onSearch = async () => {
    query.page = 1;
    await loadUsers();
};
const onReset = async () => {
    query.keyword = '';
    query.roleCode = '';
    query.status = undefined;
    query.page = 1;
    query.size = 10;
    await loadUsers();
};
const resetUserForm = () => {
    userDialog.form.username = '';
    userDialog.form.password = '';
    userDialog.form.realName = '';
    userDialog.form.email = '';
    userDialog.form.phone = '';
    userDialog.form.roleCode = 'student';
    userDialog.form.status = 1;
};
const openCreateDialog = () => {
    userDialog.mode = 'create';
    userDialog.editId = 0;
    resetUserForm();
    userDialog.visible = true;
};
const openEditDialog = (row) => {
    userDialog.mode = 'edit';
    userDialog.editId = row.id;
    userDialog.form.username = row.username;
    userDialog.form.password = '';
    userDialog.form.realName = row.realName || '';
    userDialog.form.email = row.email || '';
    userDialog.form.phone = row.phone || '';
    userDialog.form.roleCode = row.roleCode;
    userDialog.form.status = row.status;
    userDialog.visible = true;
};
const submitUser = async () => {
    if (!userFormRef.value)
        return;
    const valid = await userFormRef.value.validate().catch(() => false);
    if (!valid)
        return;
    try {
        submitLoading.value = true;
        if (userDialog.mode === 'create') {
            const payload = {
                username: userDialog.form.username.trim(),
                password: userDialog.form.password,
                realName: userDialog.form.realName.trim() || undefined,
                email: userDialog.form.email.trim() || undefined,
                phone: userDialog.form.phone.trim() || undefined,
                roleCode: userDialog.form.roleCode,
                status: userDialog.form.status
            };
            const { data } = await createAdminUserApi(payload);
            if (data.code !== 200) {
                ElMessage.error(data.message || '新增失败');
                return;
            }
            ElMessage.success('新增成功');
        }
        else {
            const payload = {
                password: userDialog.form.password || undefined,
                realName: userDialog.form.realName.trim(),
                email: userDialog.form.email.trim(),
                phone: userDialog.form.phone.trim(),
                roleCode: userDialog.form.roleCode,
                status: userDialog.form.status
            };
            const { data } = await updateAdminUserApi(userDialog.editId, payload);
            if (data.code !== 200) {
                ElMessage.error(data.message || '更新失败');
                return;
            }
            ElMessage.success('更新成功');
        }
        userDialog.visible = false;
        await loadUsers();
    }
    catch (_error) {
        ElMessage.error('提交失败');
    }
    finally {
        submitLoading.value = false;
    }
};
const onDelete = async (row) => {
    try {
        await ElMessageBox.confirm(`确定删除用户【${row.username}】吗？`, '删除确认', { type: 'warning' });
        const { data } = await deleteAdminUserApi(row.id);
        if (data.code !== 200) {
            ElMessage.error(data.message || '删除失败');
            return;
        }
        ElMessage.success('删除成功');
        await loadUsers();
    }
    catch (_error) {
        // cancelled
    }
};
const onToggleStatus = async (row, value) => {
    try {
        const { data } = await updateAdminUserApi(row.id, { status: value });
        if (data.code !== 200) {
            ElMessage.error(data.message || '状态更新失败');
            await loadUsers();
            return;
        }
        ElMessage.success(value === 1 ? '用户已启用' : '用户已禁用');
        row.status = value;
    }
    catch (_error) {
        ElMessage.error('状态更新失败');
        await loadUsers();
    }
};
const openRoleDialog = (row) => {
    roleDialog.visible = true;
    roleDialog.userId = row.id;
    roleDialog.username = row.username;
    roleDialog.roleCode = row.roleCode;
};
const submitRole = async () => {
    try {
        submitLoading.value = true;
        const { data } = await assignAdminUserRoleApi(roleDialog.userId, roleDialog.roleCode);
        if (data.code !== 200) {
            ElMessage.error(data.message || '分配角色失败');
            return;
        }
        ElMessage.success('角色分配成功');
        roleDialog.visible = false;
        await loadUsers();
    }
    catch (_error) {
        ElMessage.error('分配角色失败');
    }
    finally {
        submitLoading.value = false;
    }
};
onMounted(() => {
    void loadUsers();
});
debugger; /* PartiallyEnd: #3632/scriptSetup.vue */
const __VLS_ctx = {};
let __VLS_components;
let __VLS_directives;
// CSS variable injection 
// CSS variable injection end 
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "admin-user-page" },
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
    label: "关键词",
}));
const __VLS_18 = __VLS_17({
    label: "关键词",
}, ...__VLS_functionalComponentArgsRest(__VLS_17));
__VLS_19.slots.default;
const __VLS_20 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_21 = __VLS_asFunctionalComponent(__VLS_20, new __VLS_20({
    ...{ 'onKeyup': {} },
    modelValue: (__VLS_ctx.query.keyword),
    placeholder: "用户名/姓名/邮箱/手机号",
    clearable: true,
}));
const __VLS_22 = __VLS_21({
    ...{ 'onKeyup': {} },
    modelValue: (__VLS_ctx.query.keyword),
    placeholder: "用户名/姓名/邮箱/手机号",
    clearable: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_21));
let __VLS_24;
let __VLS_25;
let __VLS_26;
const __VLS_27 = {
    onKeyup: (__VLS_ctx.loadUsers)
};
var __VLS_23;
var __VLS_19;
const __VLS_28 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_29 = __VLS_asFunctionalComponent(__VLS_28, new __VLS_28({
    label: "角色",
}));
const __VLS_30 = __VLS_29({
    label: "角色",
}, ...__VLS_functionalComponentArgsRest(__VLS_29));
__VLS_31.slots.default;
const __VLS_32 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_33 = __VLS_asFunctionalComponent(__VLS_32, new __VLS_32({
    modelValue: (__VLS_ctx.query.roleCode),
    placeholder: "全部角色",
    clearable: true,
}));
const __VLS_34 = __VLS_33({
    modelValue: (__VLS_ctx.query.roleCode),
    placeholder: "全部角色",
    clearable: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_33));
__VLS_35.slots.default;
const __VLS_36 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_37 = __VLS_asFunctionalComponent(__VLS_36, new __VLS_36({
    label: "学生",
    value: "student",
}));
const __VLS_38 = __VLS_37({
    label: "学生",
    value: "student",
}, ...__VLS_functionalComponentArgsRest(__VLS_37));
const __VLS_40 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_41 = __VLS_asFunctionalComponent(__VLS_40, new __VLS_40({
    label: "教师",
    value: "teacher",
}));
const __VLS_42 = __VLS_41({
    label: "教师",
    value: "teacher",
}, ...__VLS_functionalComponentArgsRest(__VLS_41));
const __VLS_44 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_45 = __VLS_asFunctionalComponent(__VLS_44, new __VLS_44({
    label: "管理员",
    value: "admin",
}));
const __VLS_46 = __VLS_45({
    label: "管理员",
    value: "admin",
}, ...__VLS_functionalComponentArgsRest(__VLS_45));
var __VLS_35;
var __VLS_31;
const __VLS_48 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_49 = __VLS_asFunctionalComponent(__VLS_48, new __VLS_48({
    label: "状态",
}));
const __VLS_50 = __VLS_49({
    label: "状态",
}, ...__VLS_functionalComponentArgsRest(__VLS_49));
__VLS_51.slots.default;
const __VLS_52 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_53 = __VLS_asFunctionalComponent(__VLS_52, new __VLS_52({
    modelValue: (__VLS_ctx.query.status),
    placeholder: "全部状态",
    clearable: true,
}));
const __VLS_54 = __VLS_53({
    modelValue: (__VLS_ctx.query.status),
    placeholder: "全部状态",
    clearable: true,
}, ...__VLS_functionalComponentArgsRest(__VLS_53));
__VLS_55.slots.default;
const __VLS_56 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_57 = __VLS_asFunctionalComponent(__VLS_56, new __VLS_56({
    label: "启用",
    value: (1),
}));
const __VLS_58 = __VLS_57({
    label: "启用",
    value: (1),
}, ...__VLS_functionalComponentArgsRest(__VLS_57));
const __VLS_60 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_61 = __VLS_asFunctionalComponent(__VLS_60, new __VLS_60({
    label: "禁用",
    value: (0),
}));
const __VLS_62 = __VLS_61({
    label: "禁用",
    value: (0),
}, ...__VLS_functionalComponentArgsRest(__VLS_61));
var __VLS_55;
var __VLS_51;
const __VLS_64 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_65 = __VLS_asFunctionalComponent(__VLS_64, new __VLS_64({}));
const __VLS_66 = __VLS_65({}, ...__VLS_functionalComponentArgsRest(__VLS_65));
__VLS_67.slots.default;
const __VLS_68 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_69 = __VLS_asFunctionalComponent(__VLS_68, new __VLS_68({
    ...{ 'onClick': {} },
    type: "primary",
}));
const __VLS_70 = __VLS_69({
    ...{ 'onClick': {} },
    type: "primary",
}, ...__VLS_functionalComponentArgsRest(__VLS_69));
let __VLS_72;
let __VLS_73;
let __VLS_74;
const __VLS_75 = {
    onClick: (__VLS_ctx.onSearch)
};
__VLS_71.slots.default;
var __VLS_71;
const __VLS_76 = {}.ElButton;
/** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
// @ts-ignore
const __VLS_77 = __VLS_asFunctionalComponent(__VLS_76, new __VLS_76({
    ...{ 'onClick': {} },
}));
const __VLS_78 = __VLS_77({
    ...{ 'onClick': {} },
}, ...__VLS_functionalComponentArgsRest(__VLS_77));
let __VLS_80;
let __VLS_81;
let __VLS_82;
const __VLS_83 = {
    onClick: (__VLS_ctx.onReset)
};
__VLS_79.slots.default;
var __VLS_79;
var __VLS_67;
var __VLS_15;
const __VLS_84 = {}.ElTable;
/** @type {[typeof __VLS_components.ElTable, typeof __VLS_components.elTable, typeof __VLS_components.ElTable, typeof __VLS_components.elTable, ]} */ ;
// @ts-ignore
const __VLS_85 = __VLS_asFunctionalComponent(__VLS_84, new __VLS_84({
    data: (__VLS_ctx.tableData),
    ...{ class: "table" },
}));
const __VLS_86 = __VLS_85({
    data: (__VLS_ctx.tableData),
    ...{ class: "table" },
}, ...__VLS_functionalComponentArgsRest(__VLS_85));
__VLS_asFunctionalDirective(__VLS_directives.vLoading)(null, { ...__VLS_directiveBindingRestFields, value: (__VLS_ctx.loading) }, null, null);
__VLS_87.slots.default;
const __VLS_88 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_89 = __VLS_asFunctionalComponent(__VLS_88, new __VLS_88({
    prop: "id",
    label: "ID",
    width: "80",
}));
const __VLS_90 = __VLS_89({
    prop: "id",
    label: "ID",
    width: "80",
}, ...__VLS_functionalComponentArgsRest(__VLS_89));
const __VLS_92 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_93 = __VLS_asFunctionalComponent(__VLS_92, new __VLS_92({
    prop: "username",
    label: "用户名",
    minWidth: "130",
}));
const __VLS_94 = __VLS_93({
    prop: "username",
    label: "用户名",
    minWidth: "130",
}, ...__VLS_functionalComponentArgsRest(__VLS_93));
const __VLS_96 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_97 = __VLS_asFunctionalComponent(__VLS_96, new __VLS_96({
    prop: "realName",
    label: "姓名",
    minWidth: "110",
}));
const __VLS_98 = __VLS_97({
    prop: "realName",
    label: "姓名",
    minWidth: "110",
}, ...__VLS_functionalComponentArgsRest(__VLS_97));
const __VLS_100 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_101 = __VLS_asFunctionalComponent(__VLS_100, new __VLS_100({
    prop: "roleCode",
    label: "角色",
    minWidth: "100",
}));
const __VLS_102 = __VLS_101({
    prop: "roleCode",
    label: "角色",
    minWidth: "100",
}, ...__VLS_functionalComponentArgsRest(__VLS_101));
__VLS_103.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_103.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_104 = {}.ElTag;
    /** @type {[typeof __VLS_components.ElTag, typeof __VLS_components.elTag, typeof __VLS_components.ElTag, typeof __VLS_components.elTag, ]} */ ;
    // @ts-ignore
    const __VLS_105 = __VLS_asFunctionalComponent(__VLS_104, new __VLS_104({
        type: (__VLS_ctx.getRoleTagType(row.roleCode)),
    }));
    const __VLS_106 = __VLS_105({
        type: (__VLS_ctx.getRoleTagType(row.roleCode)),
    }, ...__VLS_functionalComponentArgsRest(__VLS_105));
    __VLS_107.slots.default;
    (__VLS_ctx.getRoleLabel(row.roleCode));
    var __VLS_107;
}
var __VLS_103;
const __VLS_108 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_109 = __VLS_asFunctionalComponent(__VLS_108, new __VLS_108({
    prop: "email",
    label: "邮箱",
    minWidth: "180",
}));
const __VLS_110 = __VLS_109({
    prop: "email",
    label: "邮箱",
    minWidth: "180",
}, ...__VLS_functionalComponentArgsRest(__VLS_109));
const __VLS_112 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_113 = __VLS_asFunctionalComponent(__VLS_112, new __VLS_112({
    prop: "phone",
    label: "手机号",
    minWidth: "120",
}));
const __VLS_114 = __VLS_113({
    prop: "phone",
    label: "手机号",
    minWidth: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_113));
const __VLS_116 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_117 = __VLS_asFunctionalComponent(__VLS_116, new __VLS_116({
    label: "状态",
    width: "120",
}));
const __VLS_118 = __VLS_117({
    label: "状态",
    width: "120",
}, ...__VLS_functionalComponentArgsRest(__VLS_117));
__VLS_119.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_119.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_120 = {}.ElSwitch;
    /** @type {[typeof __VLS_components.ElSwitch, typeof __VLS_components.elSwitch, ]} */ ;
    // @ts-ignore
    const __VLS_121 = __VLS_asFunctionalComponent(__VLS_120, new __VLS_120({
        ...{ 'onChange': {} },
        modelValue: (row.status),
        activeValue: (1),
        inactiveValue: (0),
    }));
    const __VLS_122 = __VLS_121({
        ...{ 'onChange': {} },
        modelValue: (row.status),
        activeValue: (1),
        inactiveValue: (0),
    }, ...__VLS_functionalComponentArgsRest(__VLS_121));
    let __VLS_124;
    let __VLS_125;
    let __VLS_126;
    const __VLS_127 = {
        onChange: ((value) => __VLS_ctx.onToggleStatus(row, value))
    };
    var __VLS_123;
}
var __VLS_119;
const __VLS_128 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_129 = __VLS_asFunctionalComponent(__VLS_128, new __VLS_128({
    prop: "createdAt",
    label: "创建时间",
    minWidth: "170",
}));
const __VLS_130 = __VLS_129({
    prop: "createdAt",
    label: "创建时间",
    minWidth: "170",
}, ...__VLS_functionalComponentArgsRest(__VLS_129));
const __VLS_132 = {}.ElTableColumn;
/** @type {[typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, typeof __VLS_components.ElTableColumn, typeof __VLS_components.elTableColumn, ]} */ ;
// @ts-ignore
const __VLS_133 = __VLS_asFunctionalComponent(__VLS_132, new __VLS_132({
    label: "操作",
    width: "250",
    fixed: "right",
}));
const __VLS_134 = __VLS_133({
    label: "操作",
    width: "250",
    fixed: "right",
}, ...__VLS_functionalComponentArgsRest(__VLS_133));
__VLS_135.slots.default;
{
    const { default: __VLS_thisSlot } = __VLS_135.slots;
    const [{ row }] = __VLS_getSlotParams(__VLS_thisSlot);
    const __VLS_136 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_137 = __VLS_asFunctionalComponent(__VLS_136, new __VLS_136({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }));
    const __VLS_138 = __VLS_137({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_137));
    let __VLS_140;
    let __VLS_141;
    let __VLS_142;
    const __VLS_143 = {
        onClick: (...[$event]) => {
            __VLS_ctx.openEditDialog(row);
        }
    };
    __VLS_139.slots.default;
    var __VLS_139;
    const __VLS_144 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_145 = __VLS_asFunctionalComponent(__VLS_144, new __VLS_144({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }));
    const __VLS_146 = __VLS_145({
        ...{ 'onClick': {} },
        link: true,
        type: "primary",
    }, ...__VLS_functionalComponentArgsRest(__VLS_145));
    let __VLS_148;
    let __VLS_149;
    let __VLS_150;
    const __VLS_151 = {
        onClick: (...[$event]) => {
            __VLS_ctx.openRoleDialog(row);
        }
    };
    __VLS_147.slots.default;
    var __VLS_147;
    const __VLS_152 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_153 = __VLS_asFunctionalComponent(__VLS_152, new __VLS_152({
        ...{ 'onClick': {} },
        link: true,
        type: "danger",
    }));
    const __VLS_154 = __VLS_153({
        ...{ 'onClick': {} },
        link: true,
        type: "danger",
    }, ...__VLS_functionalComponentArgsRest(__VLS_153));
    let __VLS_156;
    let __VLS_157;
    let __VLS_158;
    const __VLS_159 = {
        onClick: (...[$event]) => {
            __VLS_ctx.onDelete(row);
        }
    };
    __VLS_155.slots.default;
    var __VLS_155;
}
var __VLS_135;
var __VLS_87;
__VLS_asFunctionalElement(__VLS_intrinsicElements.div, __VLS_intrinsicElements.div)({
    ...{ class: "pager" },
});
const __VLS_160 = {}.ElPagination;
/** @type {[typeof __VLS_components.ElPagination, typeof __VLS_components.elPagination, ]} */ ;
// @ts-ignore
const __VLS_161 = __VLS_asFunctionalComponent(__VLS_160, new __VLS_160({
    ...{ 'onSizeChange': {} },
    ...{ 'onCurrentChange': {} },
    currentPage: (__VLS_ctx.query.page),
    pageSize: (__VLS_ctx.query.size),
    total: (__VLS_ctx.total),
    layout: "total, sizes, prev, pager, next, jumper",
    pageSizes: ([10, 20, 50]),
}));
const __VLS_162 = __VLS_161({
    ...{ 'onSizeChange': {} },
    ...{ 'onCurrentChange': {} },
    currentPage: (__VLS_ctx.query.page),
    pageSize: (__VLS_ctx.query.size),
    total: (__VLS_ctx.total),
    layout: "total, sizes, prev, pager, next, jumper",
    pageSizes: ([10, 20, 50]),
}, ...__VLS_functionalComponentArgsRest(__VLS_161));
let __VLS_164;
let __VLS_165;
let __VLS_166;
const __VLS_167 = {
    onSizeChange: (__VLS_ctx.loadUsers)
};
const __VLS_168 = {
    onCurrentChange: (__VLS_ctx.loadUsers)
};
var __VLS_163;
var __VLS_3;
const __VLS_169 = {}.ElDialog;
/** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
// @ts-ignore
const __VLS_170 = __VLS_asFunctionalComponent(__VLS_169, new __VLS_169({
    modelValue: (__VLS_ctx.userDialog.visible),
    title: (__VLS_ctx.userDialog.mode === 'create' ? '新增用户' : '编辑用户'),
    width: "640px",
}));
const __VLS_171 = __VLS_170({
    modelValue: (__VLS_ctx.userDialog.visible),
    title: (__VLS_ctx.userDialog.mode === 'create' ? '新增用户' : '编辑用户'),
    width: "640px",
}, ...__VLS_functionalComponentArgsRest(__VLS_170));
__VLS_172.slots.default;
const __VLS_173 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_174 = __VLS_asFunctionalComponent(__VLS_173, new __VLS_173({
    ref: "userFormRef",
    model: (__VLS_ctx.userDialog.form),
    rules: (__VLS_ctx.userRules),
    labelWidth: "110px",
}));
const __VLS_175 = __VLS_174({
    ref: "userFormRef",
    model: (__VLS_ctx.userDialog.form),
    rules: (__VLS_ctx.userRules),
    labelWidth: "110px",
}, ...__VLS_functionalComponentArgsRest(__VLS_174));
/** @type {typeof __VLS_ctx.userFormRef} */ ;
var __VLS_177 = {};
__VLS_176.slots.default;
const __VLS_179 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_180 = __VLS_asFunctionalComponent(__VLS_179, new __VLS_179({
    label: "用户名",
    prop: "username",
}));
const __VLS_181 = __VLS_180({
    label: "用户名",
    prop: "username",
}, ...__VLS_functionalComponentArgsRest(__VLS_180));
__VLS_182.slots.default;
const __VLS_183 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_184 = __VLS_asFunctionalComponent(__VLS_183, new __VLS_183({
    modelValue: (__VLS_ctx.userDialog.form.username),
    disabled: (__VLS_ctx.userDialog.mode === 'edit'),
}));
const __VLS_185 = __VLS_184({
    modelValue: (__VLS_ctx.userDialog.form.username),
    disabled: (__VLS_ctx.userDialog.mode === 'edit'),
}, ...__VLS_functionalComponentArgsRest(__VLS_184));
var __VLS_182;
const __VLS_187 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_188 = __VLS_asFunctionalComponent(__VLS_187, new __VLS_187({
    label: "密码",
    prop: "password",
}));
const __VLS_189 = __VLS_188({
    label: "密码",
    prop: "password",
}, ...__VLS_functionalComponentArgsRest(__VLS_188));
__VLS_190.slots.default;
const __VLS_191 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_192 = __VLS_asFunctionalComponent(__VLS_191, new __VLS_191({
    modelValue: (__VLS_ctx.userDialog.form.password),
    type: "password",
    showPassword: true,
    placeholder: "编辑时留空则不修改",
}));
const __VLS_193 = __VLS_192({
    modelValue: (__VLS_ctx.userDialog.form.password),
    type: "password",
    showPassword: true,
    placeholder: "编辑时留空则不修改",
}, ...__VLS_functionalComponentArgsRest(__VLS_192));
var __VLS_190;
const __VLS_195 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_196 = __VLS_asFunctionalComponent(__VLS_195, new __VLS_195({
    label: "姓名",
    prop: "realName",
}));
const __VLS_197 = __VLS_196({
    label: "姓名",
    prop: "realName",
}, ...__VLS_functionalComponentArgsRest(__VLS_196));
__VLS_198.slots.default;
const __VLS_199 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_200 = __VLS_asFunctionalComponent(__VLS_199, new __VLS_199({
    modelValue: (__VLS_ctx.userDialog.form.realName),
}));
const __VLS_201 = __VLS_200({
    modelValue: (__VLS_ctx.userDialog.form.realName),
}, ...__VLS_functionalComponentArgsRest(__VLS_200));
var __VLS_198;
const __VLS_203 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_204 = __VLS_asFunctionalComponent(__VLS_203, new __VLS_203({
    label: "邮箱",
    prop: "email",
}));
const __VLS_205 = __VLS_204({
    label: "邮箱",
    prop: "email",
}, ...__VLS_functionalComponentArgsRest(__VLS_204));
__VLS_206.slots.default;
const __VLS_207 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_208 = __VLS_asFunctionalComponent(__VLS_207, new __VLS_207({
    modelValue: (__VLS_ctx.userDialog.form.email),
}));
const __VLS_209 = __VLS_208({
    modelValue: (__VLS_ctx.userDialog.form.email),
}, ...__VLS_functionalComponentArgsRest(__VLS_208));
var __VLS_206;
const __VLS_211 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_212 = __VLS_asFunctionalComponent(__VLS_211, new __VLS_211({
    label: "手机号",
    prop: "phone",
}));
const __VLS_213 = __VLS_212({
    label: "手机号",
    prop: "phone",
}, ...__VLS_functionalComponentArgsRest(__VLS_212));
__VLS_214.slots.default;
const __VLS_215 = {}.ElInput;
/** @type {[typeof __VLS_components.ElInput, typeof __VLS_components.elInput, ]} */ ;
// @ts-ignore
const __VLS_216 = __VLS_asFunctionalComponent(__VLS_215, new __VLS_215({
    modelValue: (__VLS_ctx.userDialog.form.phone),
}));
const __VLS_217 = __VLS_216({
    modelValue: (__VLS_ctx.userDialog.form.phone),
}, ...__VLS_functionalComponentArgsRest(__VLS_216));
var __VLS_214;
const __VLS_219 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_220 = __VLS_asFunctionalComponent(__VLS_219, new __VLS_219({
    label: "角色",
    prop: "roleCode",
}));
const __VLS_221 = __VLS_220({
    label: "角色",
    prop: "roleCode",
}, ...__VLS_functionalComponentArgsRest(__VLS_220));
__VLS_222.slots.default;
const __VLS_223 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_224 = __VLS_asFunctionalComponent(__VLS_223, new __VLS_223({
    modelValue: (__VLS_ctx.userDialog.form.roleCode),
}));
const __VLS_225 = __VLS_224({
    modelValue: (__VLS_ctx.userDialog.form.roleCode),
}, ...__VLS_functionalComponentArgsRest(__VLS_224));
__VLS_226.slots.default;
const __VLS_227 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_228 = __VLS_asFunctionalComponent(__VLS_227, new __VLS_227({
    label: "学生",
    value: "student",
}));
const __VLS_229 = __VLS_228({
    label: "学生",
    value: "student",
}, ...__VLS_functionalComponentArgsRest(__VLS_228));
const __VLS_231 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_232 = __VLS_asFunctionalComponent(__VLS_231, new __VLS_231({
    label: "教师",
    value: "teacher",
}));
const __VLS_233 = __VLS_232({
    label: "教师",
    value: "teacher",
}, ...__VLS_functionalComponentArgsRest(__VLS_232));
const __VLS_235 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_236 = __VLS_asFunctionalComponent(__VLS_235, new __VLS_235({
    label: "管理员",
    value: "admin",
}));
const __VLS_237 = __VLS_236({
    label: "管理员",
    value: "admin",
}, ...__VLS_functionalComponentArgsRest(__VLS_236));
var __VLS_226;
var __VLS_222;
const __VLS_239 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_240 = __VLS_asFunctionalComponent(__VLS_239, new __VLS_239({
    label: "状态",
    prop: "status",
}));
const __VLS_241 = __VLS_240({
    label: "状态",
    prop: "status",
}, ...__VLS_functionalComponentArgsRest(__VLS_240));
__VLS_242.slots.default;
const __VLS_243 = {}.ElRadioGroup;
/** @type {[typeof __VLS_components.ElRadioGroup, typeof __VLS_components.elRadioGroup, typeof __VLS_components.ElRadioGroup, typeof __VLS_components.elRadioGroup, ]} */ ;
// @ts-ignore
const __VLS_244 = __VLS_asFunctionalComponent(__VLS_243, new __VLS_243({
    modelValue: (__VLS_ctx.userDialog.form.status),
}));
const __VLS_245 = __VLS_244({
    modelValue: (__VLS_ctx.userDialog.form.status),
}, ...__VLS_functionalComponentArgsRest(__VLS_244));
__VLS_246.slots.default;
const __VLS_247 = {}.ElRadio;
/** @type {[typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, ]} */ ;
// @ts-ignore
const __VLS_248 = __VLS_asFunctionalComponent(__VLS_247, new __VLS_247({
    value: (1),
}));
const __VLS_249 = __VLS_248({
    value: (1),
}, ...__VLS_functionalComponentArgsRest(__VLS_248));
__VLS_250.slots.default;
var __VLS_250;
const __VLS_251 = {}.ElRadio;
/** @type {[typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, typeof __VLS_components.ElRadio, typeof __VLS_components.elRadio, ]} */ ;
// @ts-ignore
const __VLS_252 = __VLS_asFunctionalComponent(__VLS_251, new __VLS_251({
    value: (0),
}));
const __VLS_253 = __VLS_252({
    value: (0),
}, ...__VLS_functionalComponentArgsRest(__VLS_252));
__VLS_254.slots.default;
var __VLS_254;
var __VLS_246;
var __VLS_242;
var __VLS_176;
{
    const { footer: __VLS_thisSlot } = __VLS_172.slots;
    const __VLS_255 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_256 = __VLS_asFunctionalComponent(__VLS_255, new __VLS_255({
        ...{ 'onClick': {} },
    }));
    const __VLS_257 = __VLS_256({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_256));
    let __VLS_259;
    let __VLS_260;
    let __VLS_261;
    const __VLS_262 = {
        onClick: (...[$event]) => {
            __VLS_ctx.userDialog.visible = false;
        }
    };
    __VLS_258.slots.default;
    var __VLS_258;
    const __VLS_263 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_264 = __VLS_asFunctionalComponent(__VLS_263, new __VLS_263({
        ...{ 'onClick': {} },
        type: "primary",
        loading: (__VLS_ctx.submitLoading),
    }));
    const __VLS_265 = __VLS_264({
        ...{ 'onClick': {} },
        type: "primary",
        loading: (__VLS_ctx.submitLoading),
    }, ...__VLS_functionalComponentArgsRest(__VLS_264));
    let __VLS_267;
    let __VLS_268;
    let __VLS_269;
    const __VLS_270 = {
        onClick: (__VLS_ctx.submitUser)
    };
    __VLS_266.slots.default;
    var __VLS_266;
}
var __VLS_172;
const __VLS_271 = {}.ElDialog;
/** @type {[typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, typeof __VLS_components.ElDialog, typeof __VLS_components.elDialog, ]} */ ;
// @ts-ignore
const __VLS_272 = __VLS_asFunctionalComponent(__VLS_271, new __VLS_271({
    modelValue: (__VLS_ctx.roleDialog.visible),
    title: "分配角色",
    width: "420px",
}));
const __VLS_273 = __VLS_272({
    modelValue: (__VLS_ctx.roleDialog.visible),
    title: "分配角色",
    width: "420px",
}, ...__VLS_functionalComponentArgsRest(__VLS_272));
__VLS_274.slots.default;
const __VLS_275 = {}.ElForm;
/** @type {[typeof __VLS_components.ElForm, typeof __VLS_components.elForm, typeof __VLS_components.ElForm, typeof __VLS_components.elForm, ]} */ ;
// @ts-ignore
const __VLS_276 = __VLS_asFunctionalComponent(__VLS_275, new __VLS_275({
    labelWidth: "110px",
}));
const __VLS_277 = __VLS_276({
    labelWidth: "110px",
}, ...__VLS_functionalComponentArgsRest(__VLS_276));
__VLS_278.slots.default;
const __VLS_279 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_280 = __VLS_asFunctionalComponent(__VLS_279, new __VLS_279({
    label: "用户名",
}));
const __VLS_281 = __VLS_280({
    label: "用户名",
}, ...__VLS_functionalComponentArgsRest(__VLS_280));
__VLS_282.slots.default;
__VLS_asFunctionalElement(__VLS_intrinsicElements.span, __VLS_intrinsicElements.span)({});
(__VLS_ctx.roleDialog.username);
var __VLS_282;
const __VLS_283 = {}.ElFormItem;
/** @type {[typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, typeof __VLS_components.ElFormItem, typeof __VLS_components.elFormItem, ]} */ ;
// @ts-ignore
const __VLS_284 = __VLS_asFunctionalComponent(__VLS_283, new __VLS_283({
    label: "角色",
}));
const __VLS_285 = __VLS_284({
    label: "角色",
}, ...__VLS_functionalComponentArgsRest(__VLS_284));
__VLS_286.slots.default;
const __VLS_287 = {}.ElSelect;
/** @type {[typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, typeof __VLS_components.ElSelect, typeof __VLS_components.elSelect, ]} */ ;
// @ts-ignore
const __VLS_288 = __VLS_asFunctionalComponent(__VLS_287, new __VLS_287({
    modelValue: (__VLS_ctx.roleDialog.roleCode),
}));
const __VLS_289 = __VLS_288({
    modelValue: (__VLS_ctx.roleDialog.roleCode),
}, ...__VLS_functionalComponentArgsRest(__VLS_288));
__VLS_290.slots.default;
const __VLS_291 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_292 = __VLS_asFunctionalComponent(__VLS_291, new __VLS_291({
    label: "学生",
    value: "student",
}));
const __VLS_293 = __VLS_292({
    label: "学生",
    value: "student",
}, ...__VLS_functionalComponentArgsRest(__VLS_292));
const __VLS_295 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_296 = __VLS_asFunctionalComponent(__VLS_295, new __VLS_295({
    label: "教师",
    value: "teacher",
}));
const __VLS_297 = __VLS_296({
    label: "教师",
    value: "teacher",
}, ...__VLS_functionalComponentArgsRest(__VLS_296));
const __VLS_299 = {}.ElOption;
/** @type {[typeof __VLS_components.ElOption, typeof __VLS_components.elOption, ]} */ ;
// @ts-ignore
const __VLS_300 = __VLS_asFunctionalComponent(__VLS_299, new __VLS_299({
    label: "管理员",
    value: "admin",
}));
const __VLS_301 = __VLS_300({
    label: "管理员",
    value: "admin",
}, ...__VLS_functionalComponentArgsRest(__VLS_300));
var __VLS_290;
var __VLS_286;
var __VLS_278;
{
    const { footer: __VLS_thisSlot } = __VLS_274.slots;
    const __VLS_303 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_304 = __VLS_asFunctionalComponent(__VLS_303, new __VLS_303({
        ...{ 'onClick': {} },
    }));
    const __VLS_305 = __VLS_304({
        ...{ 'onClick': {} },
    }, ...__VLS_functionalComponentArgsRest(__VLS_304));
    let __VLS_307;
    let __VLS_308;
    let __VLS_309;
    const __VLS_310 = {
        onClick: (...[$event]) => {
            __VLS_ctx.roleDialog.visible = false;
        }
    };
    __VLS_306.slots.default;
    var __VLS_306;
    const __VLS_311 = {}.ElButton;
    /** @type {[typeof __VLS_components.ElButton, typeof __VLS_components.elButton, typeof __VLS_components.ElButton, typeof __VLS_components.elButton, ]} */ ;
    // @ts-ignore
    const __VLS_312 = __VLS_asFunctionalComponent(__VLS_311, new __VLS_311({
        ...{ 'onClick': {} },
        type: "primary",
        loading: (__VLS_ctx.submitLoading),
    }));
    const __VLS_313 = __VLS_312({
        ...{ 'onClick': {} },
        type: "primary",
        loading: (__VLS_ctx.submitLoading),
    }, ...__VLS_functionalComponentArgsRest(__VLS_312));
    let __VLS_315;
    let __VLS_316;
    let __VLS_317;
    const __VLS_318 = {
        onClick: (__VLS_ctx.submitRole)
    };
    __VLS_314.slots.default;
    var __VLS_314;
}
var __VLS_274;
/** @type {__VLS_StyleScopedClasses['admin-user-page']} */ ;
/** @type {__VLS_StyleScopedClasses['header-row']} */ ;
/** @type {__VLS_StyleScopedClasses['module-title']} */ ;
/** @type {__VLS_StyleScopedClasses['search-form']} */ ;
/** @type {__VLS_StyleScopedClasses['table']} */ ;
/** @type {__VLS_StyleScopedClasses['pager']} */ ;
// @ts-ignore
var __VLS_178 = __VLS_177;
var __VLS_dollars;
const __VLS_self = (await import('vue')).defineComponent({
    setup() {
        return {
            loading: loading,
            submitLoading: submitLoading,
            total: total,
            tableData: tableData,
            userFormRef: userFormRef,
            getRoleLabel: getRoleLabel,
            getRoleTagType: getRoleTagType,
            query: query,
            userDialog: userDialog,
            roleDialog: roleDialog,
            userRules: userRules,
            loadUsers: loadUsers,
            onSearch: onSearch,
            onReset: onReset,
            openCreateDialog: openCreateDialog,
            openEditDialog: openEditDialog,
            submitUser: submitUser,
            onDelete: onDelete,
            onToggleStatus: onToggleStatus,
            openRoleDialog: openRoleDialog,
            submitRole: submitRole,
        };
    },
});
export default (await import('vue')).defineComponent({
    setup() {
        return {};
    },
});
; /* PartiallyEnd: #4569/main.vue */
