CREATE TABLE IF NOT EXISTS sys_user (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    username VARCHAR(50) NOT NULL,
    password VARCHAR(255) NOT NULL,
    real_name VARCHAR(50) DEFAULT NULL,
    email VARCHAR(100) DEFAULT NULL,
    phone VARCHAR(20) DEFAULT NULL,
    role_code VARCHAR(20) NOT NULL,
    status TINYINT NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_sys_user_username (username)
);

CREATE TABLE IF NOT EXISTS sys_operation_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    user_id BIGINT DEFAULT NULL,
    module_name VARCHAR(50) NOT NULL,
    operation_type VARCHAR(50) NOT NULL,
    request_path VARCHAR(200) DEFAULT NULL,
    request_param TEXT,
    result_code INT DEFAULT NULL,
    created_at DATETIME NOT NULL
);

CREATE TABLE IF NOT EXISTS sys_notice (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    title VARCHAR(120) NOT NULL,
    content TEXT NOT NULL,
    target_role VARCHAR(20) NOT NULL,
    publisher_id BIGINT NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    KEY idx_notice_target_role (target_role),
    KEY idx_notice_publisher (publisher_id)
);

CREATE TABLE IF NOT EXISTS biz_workflow_config (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    node_code VARCHAR(30) NOT NULL,
    node_name VARCHAR(50) NOT NULL,
    start_time DATETIME NOT NULL,
    end_time DATETIME NOT NULL,
    enabled TINYINT NOT NULL DEFAULT 1,
    rule_json TEXT DEFAULT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_workflow_node_code (node_code)
);

CREATE TABLE IF NOT EXISTS biz_project (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_no VARCHAR(50) NOT NULL,
    project_name VARCHAR(200) NOT NULL,
    level_code VARCHAR(20) NOT NULL,
    discipline_code VARCHAR(50) NOT NULL,
    leader_user_id BIGINT NOT NULL,
    college_name VARCHAR(100) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    budget DECIMAL(12,2) NOT NULL DEFAULT 0,
    status_code VARCHAR(30) NOT NULL,
    current_stage VARCHAR(30) DEFAULT NULL,
    expert_user_id BIGINT DEFAULT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_project_no (project_no),
    KEY idx_project_leader (leader_user_id),
    KEY idx_project_status (status_code)
);

CREATE TABLE IF NOT EXISTS biz_project_apply (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_id BIGINT NOT NULL,
    apply_content TEXT,
    innovation_point TEXT,
    expected_result TEXT,
    file_path VARCHAR(255) DEFAULT NULL,
    submit_status TINYINT NOT NULL DEFAULT 1,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_project_apply_project_id (project_id)
);

CREATE TABLE IF NOT EXISTS biz_project_status_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_id BIGINT NOT NULL,
    from_status VARCHAR(30) DEFAULT NULL,
    to_status VARCHAR(30) NOT NULL,
    operator_user_id BIGINT DEFAULT NULL,
    remark VARCHAR(500) DEFAULT NULL,
    created_at DATETIME NOT NULL,
    KEY idx_project_status_log_project (project_id)
);

CREATE TABLE IF NOT EXISTS biz_project_progress (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_id BIGINT NOT NULL,
    period_no INT NOT NULL,
    report_title VARCHAR(200) NOT NULL,
    report_content TEXT NOT NULL,
    progress_percent INT NOT NULL,
    file_path VARCHAR(255) DEFAULT NULL,
    review_status VARCHAR(20) NOT NULL,
    review_comment VARCHAR(500) DEFAULT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    KEY idx_progress_project (project_id)
);

CREATE TABLE IF NOT EXISTS biz_project_change (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_id BIGINT NOT NULL,
    change_type VARCHAR(30) NOT NULL,
    change_reason TEXT NOT NULL,
    before_json TEXT,
    after_json TEXT,
    review_status VARCHAR(20) NOT NULL,
    review_comment VARCHAR(500) DEFAULT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    KEY idx_change_project (project_id)
);

CREATE TABLE IF NOT EXISTS biz_review_record (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_id BIGINT NOT NULL,
    review_type VARCHAR(20) NOT NULL,
    target_id BIGINT NOT NULL,
    reviewer_user_id BIGINT NOT NULL,
    review_result VARCHAR(20) NOT NULL,
    review_comment VARCHAR(500) DEFAULT NULL,
    reviewed_at DATETIME NOT NULL,
    KEY idx_review_project (project_id)
);

CREATE TABLE IF NOT EXISTS biz_guidance_log (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_id BIGINT NOT NULL,
    teacher_user_id BIGINT NOT NULL,
    content TEXT NOT NULL,
    guidance_date DATETIME NOT NULL,
    created_at DATETIME NOT NULL,
    KEY idx_guidance_teacher (teacher_user_id)
);

CREATE TABLE IF NOT EXISTS biz_message (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    sender_id BIGINT DEFAULT NULL,
    receiver_id BIGINT NOT NULL,
    project_id BIGINT DEFAULT NULL,
    msg_type VARCHAR(30) NOT NULL,
    content TEXT NOT NULL,
    read_flag TINYINT NOT NULL DEFAULT 0,
    created_at DATETIME NOT NULL,
    KEY idx_message_receiver (receiver_id)
);

CREATE TABLE IF NOT EXISTS biz_project_closure (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_id BIGINT NOT NULL,
    summary TEXT NOT NULL,
    final_score DECIMAL(5,2) NOT NULL,
    review_status VARCHAR(20) NOT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_project_closure_project (project_id)
);

CREATE TABLE IF NOT EXISTS biz_project_achievement (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_id BIGINT NOT NULL,
    achievement_type VARCHAR(30) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT,
    file_path VARCHAR(255) DEFAULT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    KEY idx_achievement_project (project_id),
    KEY idx_achievement_type (achievement_type)
);

CREATE TABLE IF NOT EXISTS biz_project_task_book (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_id BIGINT NOT NULL,
    task_title VARCHAR(200) NOT NULL,
    task_content TEXT NOT NULL,
    file_path VARCHAR(255) DEFAULT NULL,
    review_status VARCHAR(20) NOT NULL,
    review_comment VARCHAR(500) DEFAULT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    UNIQUE KEY uk_task_book_project (project_id),
    KEY idx_task_book_review_status (review_status)
);

CREATE TABLE IF NOT EXISTS biz_project_fund_usage (
    id BIGINT PRIMARY KEY AUTO_INCREMENT,
    project_id BIGINT NOT NULL,
    usage_type VARCHAR(50) NOT NULL,
    amount DECIMAL(12,2) NOT NULL,
    usage_date DATE NOT NULL,
    description TEXT DEFAULT NULL,
    voucher_path VARCHAR(255) DEFAULT NULL,
    created_at DATETIME NOT NULL,
    updated_at DATETIME NOT NULL,
    KEY idx_fund_usage_project (project_id),
    KEY idx_fund_usage_date (usage_date)
);
