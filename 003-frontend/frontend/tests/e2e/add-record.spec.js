/**
 * 端到端测试：记账核心流程
 * 新用户注册登录 → 首页记一笔支出 → 保存后首页本月支出更新
 */
import { test, expect } from '@playwright/test'

const API = 'http://localhost:3001/api'
const uniq = (tag) => `e2e_${tag}_${Date.now().toString(36)}`

async function registerAndLogin(page, request) {
  const username = uniq('ar')
  const reg = await request.post(`${API}/register`, {
    data: { username, nickname: '测试用户', password: 'correct123' },
  })
  expect(reg.ok()).toBeTruthy()

  await page.goto('/login.html')
  await page.fill('#username', username)
  await page.fill('#password', 'correct123')
  await page.click('#loginBtn')
  await expect(page).toHaveURL(/dashboard\.html/)
  return username
}

test('新用户记一笔支出，保存后首页本月支出更新', async ({ page, request }) => {
  await registerAndLogin(page, request)

  // 新用户初始本月支出应为 ¥0
  const expenseCard = page.locator('.card').filter({ hasText: '本月支出' })
  await expect(expenseCard).toContainText('¥0')

  // 通过悬浮 + 按钮进入记一笔页
  await page.click('a.fab-button')
  await expect(page).toHaveURL(/add_record\.html/)

  // 等待分类与账户加载完成并自动选中第一项
  await expect(page.locator('.category-option.selected')).toHaveCount(1)
  await expect(page.locator('.account-chip.selected')).toHaveCount(1)

  // 直接输入金额保存
  await page.fill('#amountInput', '88.5')
  await page.click('#saveBtn')

  // 回到首页，本月支出更新为 88.50
  await expect(page).toHaveURL(/dashboard\.html/)
  await expect(expenseCard).toContainText('88.5')
})

test('明细页可以看到刚记的支出记录', async ({ page, request }) => {
  await registerAndLogin(page, request)

  await page.click('a.fab-button')
  await expect(page).toHaveURL(/add_record\.html/)
  await expect(page.locator('.category-option.selected')).toHaveCount(1)
  await expect(page.locator('.account-chip.selected')).toHaveCount(1)
  await page.fill('#amountInput', '66')
  await page.click('#saveBtn')
  await expect(page).toHaveURL(/dashboard\.html/)

  // 进入明细页，列表应包含金额 66 的记录
  await page.goto('/transaction_history.html')
  await expect(page.locator('body')).toContainText('66')
})
