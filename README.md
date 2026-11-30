# 财务管家（Finance Manager）

个人/家庭记账管理工具，支持快速记账、多账户管理、自定义分类、月度收支统计与趋势分析等功能。

本项目使用 AI 编程工具（Claude Code 等）辅助完成全流程开发，覆盖从产品需求、UI 原型、数据库设计、Java 后端、浏览器端页面、后台管理系统到跨端 App 的完整环节，是一次完整的 AI 编程（Vibe Coding）实践。

## 项目结构

| 目录 | 角色 | 说明 |
|------|------|------|
| `002-ui-prototype` | UI 设计 | Google Stitch 生成的产品原型图与 1:1 落地代码 |
| `003-frontend` | 前端 | 浏览器端页面（原生 HTML/JS）+ Node.js 后端（Express + MySQL）+ 自动化测试 |
| `004-database` | 数据库 | MySQL 建库建表脚本（8 张表） |
| `005-java-backend` | Java 后端 | Spring Boot + MyBatis 接口服务（用户认证、记账、账户、分类、统计） |
| `006-admin-system` | 后台管理 | 运营管理端（Node.js + Express + JWT） |
| `007-mobile-app` | 跨端 App | uniapp（Vue3）应用，一套代码适配 iOS / Android / 微信小程序 / H5 |

## 技术栈

- **后端**：Spring Boot 2.7 / Java 17、MyBatis、Node.js、Express、JWT
- **数据库**：MySQL（users、ledgers、accounts、categories、transactions、budgets 等 8 张表）
- **前端**：原生 HTML/JS、Vue3 + uniapp、uni.scss 设计系统
- **测试**：Vitest、Playwright、Allure
- **AI 工具**：Claude Code（代码生成与迭代）、Google Stitch（UI 原型）、Codex、Trae

## 快速开始

1. 导入数据库：`mysql -u root -p finance_manager < 004-database/finance_manager.sql`
2. 启动 Java 后端（端口 8081）：`cd 005-java-backend/finance-manager-api && mvn spring-boot:run`
3. 启动浏览器端后端（端口 3001）：`cd 003-frontend/backend && npm install && npm start`
4. 浏览器端页面直接用浏览器打开 `003-frontend/frontend/pages/login.html`
5. 跨端 App：`cd 007-mobile-app/finance-app && npm install && npm run dev:h5`

> 各模块的详细说明见对应目录内的 README 与设计文档。

## 测试

```bash
cd 003-frontend/frontend

npm run test        # Vitest：页面结构（jsdom）与核心模块功能测试
npm run test:e2e    # Playwright：登录/注册/记账/统计 端到端测试（自动拉起前后端服务）
npm run test:report # Allure 报告渲染（需 Java 环境），结果文件在 allure-results/
```

测试结果（Allure 原始数据）已随仓库提交在 `003-frontend/frontend/allure-results/`。
