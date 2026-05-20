# 大创管理器 (Dachuang Manager)

大学生创新创业项目管理系统 — 涵盖项目申报、评审、过程管理、经费管理、结题验收的全流程管理平台。

## 技术栈

### 后端
- **Java 17** + **Spring Boot 3.3.5**
- **MyBatis-Plus** 3.5.7（ORM）
- **MySQL**（数据库）+ **Redis**（缓存）+ **Elasticsearch**（搜索）
- **Spring Security** + **JWT**（认证授权）
- **WebSocket**（即时通讯）
- **Apache POI**（Word 申报书导出）

### 前端
- **Vue 3.5** + **TypeScript 5.8** + **Vite 6.2**
- **Element Plus** 2.9（UI 组件库）
- **Pinia**（状态管理）+ **Vue Router**（路由）
- **Axios**（HTTP 客户端）
- **SCSS**（样式预处理）

## 功能模块

| 角色 | 功能 |
|------|------|
| **学生** | 项目申报、进度报告、经费记录、变更申请、结题申请、成果提交、消息聊天 |
| **教师** | 项目评审、指导日志、指导学生、消息聊天 |
| **管理员** | 用户管理、项目管理、统计报表、经费审核、公告发布、流程配置、系统设置 |

### 核心业务
- 项目申报与任务书管理
- 多阶段评审（专家评审、学院审核）
- 项目进度跟踪与变更管理
- 经费使用记录与审核
- 教师指导日志
- 系统公告与内部消息
- 结题验收与成果管理（论文、专利等）
- 可配置的工作流窗口

## 快速开始

### 环境要求
- **JDK 17+**
- **Node.js**（推荐 18+）
- **MySQL 8.0+**
- **Redis**
- **Elasticsearch**（可选，用于搜索功能）

### 数据库初始化

数据库表结构在应用启动时自动创建并初始化种子数据。

默认连接配置（`application-dev.yml`）：
- **数据库**：`127.0.0.1:3306/dachuang_manager`
- **Redis**：`127.0.0.1:6379`
- **Elasticsearch**：`127.0.0.1:9200`

### 启动后端

```bash
cd backend
./mvnw spring-boot:run
```

后端服务启动在 `http://localhost:8080`。

### 启动前端

```bash
cd frontend
npm install
npm run dev
```

前端开发服务器启动在 `http://localhost:5173`。

### 默认测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin1 | 123456 |
| 教师 | teacher1 | 123456 |
| 学生 | student1 | 123456 |

## 项目结构

```
dachuang-manager/
├── backend/                          # Spring Boot 后端
│   ├── src/main/java/com/dachuang/manager/
│   │   ├── common/                   # 通用工具与响应类
│   │   ├── config/                   # 安全、JWT、CORS、WebSocket 配置
│   │   ├── controller/               # REST 控制器
│   │   ├── dto/                      # 数据传输对象
│   │   ├── entity/                   # 数据实体
│   │   ├── mapper/                   # MyBatis-Plus 映射器
│   │   └── service/                  # 业务逻辑层
│   ├── src/main/resources/
│   │   ├── application.yml
│   │   ├── application-dev.yml
│   │   └── sql/                      # 数据库 DDL 与种子数据
│   └── pom.xml
├── frontend/                         # Vue 3 前端
│   ├── src/
│   │   ├── api/                      # API 接口封装
│   │   ├── components/               # 公共组件
│   │   ├── pages/                    # 页面组件
│   │   ├── router/                   # 路由配置与守卫
│   │   ├── store/                    # Pinia 状态管理
│   │   ├── styles/                   # 全局样式
│   │   └── utils/                    # 工具函数
│   └── package.json
└── README.md
```

## API 概览

API 路径以角色划分：

- `POST /api/auth/login` — 登录
- `/api/student/**` — 学生接口（需 `ROLE_STUDENT`）
- `/api/teacher/**` — 教师接口（需 `ROLE_TEACHER`）
- `/api/admin/**` — 管理员接口（需 `ROLE_ADMIN`）
- `/ws/**` — WebSocket 消息端点

认证方式：JWT Bearer Token。
