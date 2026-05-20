INSERT INTO sys_user (username, password, real_name, email, phone, role_code, status, created_at, updated_at)
SELECT 'admin1', '123456', '系统管理员', 'admin1@example.com', '13800000001', 'admin', 1, NOW(), NOW()
    WHERE NOT EXISTS (SELECT 1 FROM sys_user WHERE username = 'admin1');

INSERT INTO sys_user (username, password, real_name, email, phone, role_code, status, created_at, updated_at)
SELECT 'teacher1', '123456', '默认教师', 'teacher1@example.com', '13800000002', 'teacher', 1, NOW(), NOW()
    WHERE NOT EXISTS (SELECT 1 FROM sys_user WHERE username = 'teacher1');

INSERT INTO sys_user (username, password, real_name, email, phone, role_code, status, created_at, updated_at)
SELECT 'student1', '123456', '默认学生', 'student1@example.com', '13800000003', 'student', 1, NOW(), NOW()
    WHERE NOT EXISTS (SELECT 1 FROM sys_user WHERE username = 'student1');

INSERT INTO biz_workflow_config (node_code, node_name, start_time, end_time, enabled, rule_json, created_at, updated_at)
SELECT 'PROJECT_APPLY', '项目申报窗口', '2020-01-01 00:00:00', '2035-12-31 23:59:59', 1, '{}', NOW(), NOW()
    WHERE NOT EXISTS (SELECT 1 FROM biz_workflow_config WHERE node_code = 'PROJECT_APPLY');

INSERT INTO biz_workflow_config (node_code, node_name, start_time, end_time, enabled, rule_json, created_at, updated_at)
SELECT 'PROGRESS_REPORT', '进度报告窗口', '2020-01-01 00:00:00', '2035-12-31 23:59:59', 1, '{}', NOW(), NOW()
    WHERE NOT EXISTS (SELECT 1 FROM biz_workflow_config WHERE node_code = 'PROGRESS_REPORT');

INSERT INTO biz_workflow_config (node_code, node_name, start_time, end_time, enabled, rule_json, created_at, updated_at)
SELECT 'PROJECT_CHANGE', '变更申请窗口', '2020-01-01 00:00:00', '2035-12-31 23:59:59', 1, '{}', NOW(), NOW()
    WHERE NOT EXISTS (SELECT 1 FROM biz_workflow_config WHERE node_code = 'PROJECT_CHANGE');

INSERT INTO biz_workflow_config (node_code, node_name, start_time, end_time, enabled, rule_json, created_at, updated_at)
SELECT 'TEACHER_REVIEW', '教师评审窗口', '2020-01-01 00:00:00', '2035-12-31 23:59:59', 1, '{}', NOW(), NOW()
    WHERE NOT EXISTS (SELECT 1 FROM biz_workflow_config WHERE node_code = 'TEACHER_REVIEW');

INSERT INTO biz_workflow_config (node_code, node_name, start_time, end_time, enabled, rule_json, created_at, updated_at)
SELECT 'GUIDANCE_LOG', '指导日志窗口', '2020-01-01 00:00:00', '2035-12-31 23:59:59', 1, '{}', NOW(), NOW()
    WHERE NOT EXISTS (SELECT 1 FROM biz_workflow_config WHERE node_code = 'GUIDANCE_LOG');

INSERT INTO biz_workflow_config (node_code, node_name, start_time, end_time, enabled, rule_json, created_at, updated_at)
SELECT 'CLOSURE_SUBMIT', '结题与成果窗口', '2020-01-01 00:00:00', '2035-12-31 23:59:59', 1, '{}', NOW(), NOW()
    WHERE NOT EXISTS (SELECT 1 FROM biz_workflow_config WHERE node_code = 'CLOSURE_SUBMIT');

INSERT INTO biz_workflow_config (node_code, node_name, start_time, end_time, enabled, rule_json, created_at, updated_at)
SELECT 'TASK_BOOK_SUBMIT', '申报书提交窗口', '2020-01-01 00:00:00', '2035-12-31 23:59:59', 1, '{}', NOW(), NOW()
    WHERE NOT EXISTS (SELECT 1 FROM biz_workflow_config WHERE node_code = 'TASK_BOOK_SUBMIT');

UPDATE biz_workflow_config SET node_name = '项目申报窗口' WHERE node_code = 'PROJECT_APPLY';
UPDATE biz_workflow_config SET node_name = '进度报告窗口' WHERE node_code = 'PROGRESS_REPORT';
UPDATE biz_workflow_config SET node_name = '变更申请窗口' WHERE node_code = 'PROJECT_CHANGE';
UPDATE biz_workflow_config SET node_name = '教师评审窗口' WHERE node_code = 'TEACHER_REVIEW';
UPDATE biz_workflow_config SET node_name = '指导日志窗口' WHERE node_code = 'GUIDANCE_LOG';
UPDATE biz_workflow_config SET node_name = '结题与成果窗口' WHERE node_code = 'CLOSURE_SUBMIT';
UPDATE biz_workflow_config SET node_name = '申报书提交窗口' WHERE node_code = 'TASK_BOOK_SUBMIT';
