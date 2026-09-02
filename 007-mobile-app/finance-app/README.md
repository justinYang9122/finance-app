# 财务管家 - 跨端 App（uniapp）

> 基于 uniapp 开发的财务管家跨端应用，与浏览器端**界面与功能保持一致**。
>
> 支持：**iOS App**、**Android App**、**微信小程序**、H5

## 功能清单

| 页面 | 功能 | 对应浏览器端 |
|------|------|------|
| 登录 | 用户名+密码登录（JWT Token） | pages/login.html |
| 注册 | 注册新账号（用户名/昵称/密码/确认密码） | pages/register.html |
| 首页 | 本月收入/支出/结余、分类支出 TOP3、最近记账 | pages/dashboard.html |
| 记一笔 | 支出/收入切换、分类选择、金额、账户、备注 | pages/add_record.html |
| 统计 | 年度收支概览、支出分类环形图、收支趋势折线图、年份切换 | pages/statistics.html |
| 明细 | 全部/支出/收入筛选、按月分组、无限滚动分页 | pages/transaction_history.html |
| 设置 | 用户信息、头像（本地）、账户管理、分类管理、退出登录 | pages/settings.html |
| 账户管理 | 账户增删改查（emoji 图标） | pages/account.html |
| 分类管理 | 支出/收入分类增删改查（emoji 图标） | pages/category.html |

> **差异说明**（按需求调整）：
> - 统计页**已移除"导出Excel"**功能（需求要求）
> - 浏览器端的 `alert/confirm` 在 App 端对应为原生弹窗（`uni.showModal`），文案一致
> - 首页在无数据时展示空状态（修正了浏览器端无数据时残留示例数据的问题）

## 项目结构

```
finance-app/
├── index.html                # H5 入口页面
├── vite.config.js            # CLI 构建配置
├── package.json              # 依赖与构建脚本
└── src/                      # 源码目录
    ├── pages.json            # 页面路由 + 全局样式配置
    ├── manifest.json         # 应用配置（三端）
    ├── App.vue               # 应用入口 + 全局样式
    ├── main.js               # Vue3 入口
    ├── uni.scss              # 设计系统变量（樱花粉+薰衣草紫）
    ├── common/
    │   ├── config.js         # API 地址配置（重要！见下文）
    │   ├── request.js        # 请求封装（统一携带 JWT Token）
    │   ├── api.js            # 后端接口定义
    │   └── utils.js          # 工具函数（金额格式化、日期、弹窗等）
    ├── components/
    │   └── bottom-nav.vue    # 底部导航（含中间悬浮"+"按钮）
    └── pages/
        ├── login/            # 登录
        ├── register/         # 注册
        ├── dashboard/        # 首页
        ├── add-record/       # 记一笔
        ├── statistics/       # 统计（Canvas 手绘图表）
        ├── transaction-history/  # 明细
        ├── settings/         # 设置
        ├── account/          # 账户管理
        └── category/         # 分类管理
```

## 后端依赖

本应用与浏览器端共用同一套后端 API（Node.js + Express + MySQL，端口 3001，后端代码见同系列浏览器端项目）。

启动方式（在后端项目目录执行）：

```bash
npm install
npm start        # 监听 http://localhost:3001
```

## API 地址配置

编辑 `common/config.js`：

| 场景 | API_BASE 配置 |
|------|------|
| H5 浏览器开发 | `http://localhost:3001/api`（默认，后端已开 CORS） |
| iOS/Android 真机调试 | `http://电脑局域网IP:3001/api`（手机与电脑同一 WiFi） |
| 微信小程序开发工具 | `http://localhost:3001/api`（开发者工具中勾选"不校验合法域名"） |
| 微信小程序正式发布 | `https://线上域名/api`（需在小程序后台配置合法 request 域名，必须 HTTPS） |

## 运行方式

### 方式一：HBuilderX（推荐，支持三端打包）

1. 下载安装 [HBuilderX](https://www.dcloud.io/hbuilderx.html)
2. 文件 → 导入 → 从本地目录导入，选择 `finance-app` 文件夹
3. 运行：
   - **iOS/Android**：运行 → 运行到手机或模拟器（App 基座）
   - **微信小程序**：运行 → 运行到小程序模拟器 → 微信开发者工具
   - **H5**：运行 → 运行到浏览器
4. 打包发布：发行 → 原生App-云打包 / 小程序-微信 / 网站-H5

### 方式二：命令行（CLI）

```bash
npm install

# H5 开发
npm run dev:h5

# 微信小程序开发（产物在 dist/dev/mp-weixin，用微信开发者工具打开）
npm run dev:mp-weixin

# App 资源构建（产物在 dist/build/app，配合 HBuilderX 云打包/离线打包）
npm run build:app
```

> 微信小程序需要真实的 AppID：在 `manifest.json` → mp-weixin → appid 中填写（或使用测试号）。

## 手动验证清单

启动后端后，在浏览器打开 H5 版（`npm run dev:h5` → http://localhost:5173），按以下清单逐项验证：

| # | 验证项 | 预期结果 |
|---|--------|----------|
| 1 | 打开应用 | 自动跳转到登录页（粉色渐变背景 + 白色卡片） |
| 2 | 未输入直接登录 | 用户名/密码下方出现红色错误提示 |
| 3 | 输入错误密码登录 | 提示"用户名或密码错误" |
| 4 | 正确登录 | 跳转首页，显示本月收入/支出/结余 |
| 5 | 首页分类支出/最近记账 | 显示 TOP3 支出分类与最近 3 条记录 |
| 6 | 点击悬浮"+"按钮 | 进入记一笔页，分类/账户自动选中第一项 |
| 7 | 切换支出/收入 | 分类网格随之切换 |
| 8 | 输入金额保存 | 跳回首页，本月支出随之增加 |
| 9 | 统计页 | 年度收入/支出/结余正确，环形图+折线图正常绘制 |
| 10 | 统计页无"导出Excel"按钮 | 按需求已移除 |
| 11 | 明细页筛选 全部/支出/收入 | 列表按类型过滤，滚动到底自动加载更多 |
| 12 | 设置页 | 显示昵称与注册时间 |
| 13 | 账户管理/分类管理 | 增删改查弹窗正常（emoji 图标选择） |
| 14 | 退出登录 | 确认后回到登录页 |

## 技术说明

- **框架**：uniapp（Vue 3 + Vite），一套代码编译多端
- **设计系统**：与浏览器端一致 —— 樱花粉 #FFB7C5 + 薰衣草紫 #C9B8E8 渐变、
  收入薄荷绿 #7DD3C0、支出珊瑚红 #FFA09B、奶油白背景 #FFF9F5
- **图表**：统计页环形图/折线图为 Canvas 手绘（无第三方图表库），
  兼容 iOS / Android / 微信小程序 / H5，配色与浏览器端 Chart.js 一致
- **数据存储**：Token 等会话数据使用 `uni.setStorageSync`（等价于浏览器端 localStorage）
- **单位**：样式使用 rpx（750rpx = 屏幕宽度），自动适配各端屏幕
- **安全区**：底部导航适配 iPhone 底部安全区（safe-area-inset-bottom），
  顶部适配状态栏（--status-bar-height）
- **接口**：与浏览器端完全相同的 REST API（登录、注册、账户、分类、交易、统计）
