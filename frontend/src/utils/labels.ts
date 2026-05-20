const projectStatusLabelMap: Record<string, string> = {
  SUBMITTED: '已提交',
  UNDER_REVIEW: '审核中',
  APPROVED: '已通过',
  CLOSED: '已结题',
  TERMINATED: '已终止'
};

const projectLevelLabelMap: Record<string, string> = {
  SCHOOL: '校级',
  PROVINCE: '省级',
  NATIONAL: '国家级'
};

const reviewStatusLabelMap: Record<string, string> = {
  PENDING: '待审核',
  APPROVED: '已通过',
  REJECTED: '已驳回',
  SUBMITTED: '已提交'
};

const achievementTypeLabelMap: Record<string, string> = {
  PAPER: '论文',
  PATENT: '专利',
  SOFTWARE: '软件著作权',
  AWARD: '获奖',
  OTHER: '其他'
};

const messageTypeLabelMap: Record<string, string> = {
  CHAT: '聊天消息',
  NOTICE: '公告通知',
  REVIEW_RESULT: '审核结果',
  PROGRESS_SUBMITTED: '进度提交',
  CHANGE_SUBMITTED: '变更提交',
  TASK_BOOK_SUBMITTED: '申报书提交',
  CLOSURE_SUBMITTED: '结题提交',
  GUIDANCE_LOG: '指导日志',
  SYSTEM: '系统消息'
};

const operationModuleLabelMap: Record<string, string> = {
  USER_MANAGEMENT: '用户管理',
  PROJECT_MANAGEMENT: '项目管理',
  REPORT: '报表统计',
  WORKFLOW: '流程配置',
  SETTING: '系统设置'
};

const operationTypeLabelMap: Record<string, string> = {
  CREATE: '新增',
  UPDATE: '编辑',
  DELETE: '删除',
  ASSIGN_ROLE: '分配角色',
  CHANGE_STATUS: '状态变更',
  ASSIGN_EXPERT: '分配专家',
  EXPORT_EXCEL: '导出Excel',
  EXPORT_WORD: '导出Word',
  CREATE_NODE: '新增节点',
  UPDATE_NODE: '更新节点',
  DELETE_NODE: '删除节点',
  SYNC_PROJECT_INDEX: '同步索引'
};

const reviewTypeLabelMap: Record<string, string> = {
  PROGRESS: '进度报告',
  CHANGE: '变更申请',
  TASK_BOOK: '申报书',
  CLOSURE: '结题报告'
};

const fundUsageTypeLabelMap: Record<string, string> = {
  MATERIAL: '材料采购',
  TRAVEL: '调研差旅',
  MEETING: '会议交流',
  SERVICE: '外包服务',
  DEVICE: '设备购置',
  OTHER: '其他'
};

function resolveLabel(code: string | undefined | null, map: Record<string, string>): string {
  if (!code) {
    return '-';
  }
  const normalized = code.trim().toUpperCase();
  return map[normalized] || code;
}

export const labelProjectStatus = (code: string | undefined | null) =>
  resolveLabel(code, projectStatusLabelMap);

export const labelProjectLevel = (code: string | undefined | null) =>
  resolveLabel(code, projectLevelLabelMap);

export const labelReviewStatus = (code: string | undefined | null) =>
  resolveLabel(code, reviewStatusLabelMap);

export const labelAchievementType = (code: string | undefined | null) =>
  resolveLabel(code, achievementTypeLabelMap);

export const labelMessageType = (code: string | undefined | null) =>
  resolveLabel(code, messageTypeLabelMap);

export const labelOperationModule = (code: string | undefined | null) =>
  resolveLabel(code, operationModuleLabelMap);

export const labelOperationType = (code: string | undefined | null) =>
  resolveLabel(code, operationTypeLabelMap);

export const labelReviewType = (code: string | undefined | null) =>
  resolveLabel(code, reviewTypeLabelMap);

export const labelFundUsageType = (code: string | undefined | null) =>
  resolveLabel(code, fundUsageTypeLabelMap);
