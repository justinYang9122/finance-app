# 财务管家前端自动化测试说明

> 面试速读版：这套测试分三层（Vitest 功能测试 10 例 + Vitest 页面结构测试 16 例 + Playwright 端到端测试 7 例），
> 全部用例加起来约 1 秒 + 12 秒即可跑完，Allure 统一收集结果。

## 一、整体思路：测试金字塔

```
            ┌─────────────────┐
            │ Playwright E2E  │  7 例：真实浏览器走完整用户流程（慢、贵、最接近用户）
            ├─────────────────┤
            │ Vitest 页面结构  │ 16 例：9 个页面的关键元素/表单/图表容器是否齐全（快、防改坏页面）
            ├─────────────────┤
            │ Vitest 功能测试  │ 10 例：Auth/Storage/Utils 纯逻辑（毫秒级、数量最多最便宜）
            └─────────────────┘
```

一句话总结：**底层测"零件对不对"，顶层测"整个机器能不能用"**。
越底层的测试跑得越快、写得越多；越顶层的越接近真实用户、跑得越慢、只覆盖核心流程。

## 二、三层各测什么

### 1. Vitest 功能测试（`tests/functional/app.test.js`，10 例）

测 `js/app.js` 里的纯逻辑，不依赖浏览器和后端：

| 模块 | 测什么 | 典型用例 |
|------|--------|----------|
| Auth | 密码哈希、注册/登录/登出 | 注册后能登录、重复注册报"用户名已存在"、登出清除会话 |
| Storage | localStorage 数据隔离 | 用户数据按用户名隔离，切换用户读不到别人的数据 |
| Utils | 金额汇总、当月筛选、ID 生成 | 收入-支出=结余；只保留当月交易（含月末当天） |

**关键概念**：`jsdom` = 在内存里模拟的浏览器环境（有 window、localStorage，但不渲染界面）。
每个用例创建独立的 jsdom 实例，测试数据互不污染。

### 2. Vitest 页面结构测试（`tests/ui/pages.test.js`，16 例）

把 9 个 HTML 页面读进 jsdom，验证文档结构和关键元素存在：

- 每个页面是完整 HTML 文档（DOCTYPE、title）
- login/register 页有用户名、密码输入框和按钮
- dashboard 页有本月收入/支出/结余三张卡片和记账入口
- statistics 页有两个图表 canvas（`#expenseChart`、`#trendChart`）

**价值**：页面改版时防止"不小心删掉某个输入框/按钮"这类低级事故。

### 3. Playwright 端到端测试（`tests/e2e/`，7 例）

用真实 Chromium 浏览器走完整用户流程，真实请求后端 API 和 MySQL：

| 文件 | 用例 | 操作 → 断言 |
|------|------|-------------|
| auth.spec.js | 未输入直接登录 | 点登录 → 用户名/密码下方出现红色错误提示 |
| auth.spec.js | 错误密码登录 | 填错密码 → 提示"用户名或密码错误" |
| auth.spec.js | 正确登录 | 登录 → 跳转首页 → 显示本月收支卡片 |
| auth.spec.js | 注册自动登录 | 填注册表单 → 自动进入首页 |
| add-record.spec.js | 记一笔支出 | 首页 ¥0 → 点 + → 记 88.5 → 回首页显示 88.5 |
| add-record.spec.js | 明细记录 | 记 66 元 → 明细页能看到这笔记录 |
| statistics.spec.js | 统计图表 | 登录 → 统计页两个 canvas 完成绘制 |

**关键机制**（面试常问）：

- **webServer 自动起服务**：`playwright.config.js` 里配置了两条命令——后端 `node server.js`（3001）和静态页面服务（5500），跑测试时自动拉起，`reuseExistingServer: true` 表示已启动就复用
- **auto-waiting 自动等待**：`await expect(locator).toHaveText(...)` 会自动重试等待元素出现/文本变化，不用手写 sleep
- **测试数据隔离**：每个用例用 `Date.now()` 生成唯一用户名，现场注册新用户，跑多少次都不互相影响
- **处理异步加载**：记一笔页的分类/账户是接口异步加载的，测试先等 `.category-option.selected` 出现（自动选中完成）再点保存

### 4. Allure 报告

`vitest.config.js` 和 `playwright.config.js` 里分别挂了 `allure-vitest` / `allure-playwright` 两个 reporter，
每次运行把每条用例（名称/状态/耗时/截图）写成 JSON 到 `allure-results/`。
执行 `npm run test:report`（即 `allure serve`）渲染成可视化 HTML 报告——渲染这一步需要 Java 环境，通常在 CI 里做。

## 三、运行方式

```bash
cd 003-frontend/frontend
npm run test        # Vitest 全部（<1 秒）
npm run test:e2e    # Playwright 全部（约 12 秒，自动拉起前后端）
npm run test:all    # 两者都跑
npm run test:report # Allure 报告渲染（需 Java）
```

## 四、面试高频问答（照这个答）

**Q1：为什么选 Vitest 和 Playwright，不用 Jest/Cypress？**
A：Vitest 与 Vite 同生态、原生支持 ESM 和 TS，开箱即用不用额外配置；Playwright 相比 Cypress 是真正的多浏览器支持（Chromium/Firefox/WebKit）、自带 webServer 管理、auto-waiting 机制让用例更稳定。而且这两个工具正是 AI 编程时代社区的主流选择。

**Q2：你的测试是怎么分层的？**
A：三层金字塔——底层 26 个 Vitest 用例测纯逻辑和页面结构（毫秒级），顶层 7 个 Playwright 用例只覆盖核心用户链路（登录、记账、统计）。底层多而快，顶层少而精，保证"改坏零件马上知道、核心流程坏了一定知道"。

**Q3：E2E 测试怎么保证稳定不"偶发挂"？**
A：三招——① 每轮用唯一用户名注册新用户，数据完全隔离；② 依赖 Playwright 的 auto-waiting，不写死 sleep；③ 对异步加载的元素（分类/账户列表）先等"自动选中"状态出现再操作，避免竞态。

**Q4：webServer 是怎么配合测试的？**
A：在 `playwright.config.js` 的 webServer 里声明后端（3001）和静态页面服务（5500）的启动命令，测试开始时自动拉起、结束自动回收；日常开发后端已经起着，`reuseExistingServer` 直接复用，不会起重复进程。

**Q5：测试发现过真实的 bug 吗？**
A：有，这次补测试就抓出来三个——① `app.js` 第 74 行缺右括号，整个文件之前根本无法解析（这也是页面都改用内联脚本的原因）；② `getCurrentMonthRange` 的 end 取月末当天 00:00，导致**月末最后一天**的记录被过滤掉，已改为 23:59:59.999；③ `server.js` 用 `|| 'root'` 兜底数据库密码，导致空密码的本地 MySQL 连不上，改为 `??` 运算符。修复后 33 个用例全部通过。

**Q6：覆盖率多少？**
A：没有刻意统计行覆盖率——我的策略是"核心模块全测、主链路必测"：认证逻辑、金额汇总、当月筛选 100% 覆盖；用户主流程（登录→记账→明细→统计）100% 覆盖。对中小项目来说，测关键路径的性价比远高于刷覆盖率数字。

**Q7：如果接入 CI 你会怎么加？**
A：GitHub Actions——checkout → npm ci → 起 MySQL 服务容器 → `npx playwright install chromium` → `npm run test:all` → 用 allure 的 GitHub Action 生成并发布报告页。测试挂了就阻断合并。

**Q8：Allure 报告怎么产生的？**
A：测试运行时不产生 HTML——两个 reporter（allure-vitest / allure-playwright）把每次运行写成标准格式的 JSON 结果文件（allure-results/），再由 `allure serve`（Java 实现）把 JSON 渲染成带截图、耗时、历史趋势的 HTML 报告。数据与渲染分离，方便 CI 归档。

## 五、面试速记卡

| 项 | 值 |
|----|----|
| 用例总数 | **33**（Vitest 26 + Playwright E2E 7） |
| 运行耗时 | Vitest <1s，E2E ≈12s |
| 覆盖范围 | 认证/记账/统计主链路 100% |
| 工具链 | Vitest + jsdom、Playwright + Chromium、Allure |
| 发现并修复的 bug | 3 个（语法错误、月末边界、空密码） |
| 稳定性手段 | 唯一用户名数据隔离 + auto-waiting + 异步等待断言 |
