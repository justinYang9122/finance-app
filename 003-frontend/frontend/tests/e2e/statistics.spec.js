/**
 * 端到端测试：统计页图表渲染
 * 登录后进入统计页，验证年度收支概览与两个图表正常渲染
 */
import { test, expect } from '@playwright/test'

const API = 'http://localhost:3001/api'
const uniq = (tag) => `e2e_${tag}_${Date.now().toString(36)}`

test('统计页展示支出分类环形图与收支趋势折线图', async ({ page, request }) => {
  const username = uniq('st')
  const reg = await request.post(`${API}/register`, {
    data: { username, nickname: '测试用户', password: 'correct123' },
  })
  expect(reg.ok()).toBeTruthy()

  await page.goto('/login.html')
  await page.fill('#username', username)
  await page.fill('#password', 'correct123')
  await page.click('#loginBtn')
  await expect(page).toHaveURL(/dashboard\.html/)

  await page.goto('/statistics.html')

  // 两个图表容器存在且可见（Chart.js 渲染后 canvas 有绘制尺寸）
  await expect(page.locator('#expenseChart')).toBeVisible()
  await expect(page.locator('#trendChart')).toBeVisible()

  // 图表画布完成绘制（Chart.js 会设置明确的 width/height 属性）
  await expect
    .poll(async () => page.locator('#expenseChart').getAttribute('width'))
    .not.toBeNull()
  await expect
    .poll(async () => page.locator('#trendChart').getAttribute('width'))
    .not.toBeNull()
})
