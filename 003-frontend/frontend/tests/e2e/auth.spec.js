/**
 * 端到端测试：登录与注册流程
 * 前置：后端 API（localhost:3001）与静态页面服务（localhost:5500）
 */
import { test, expect } from '@playwright/test'

const API = 'http://localhost:3001/api'
const uniq = (tag) => `e2e_${tag}_${Date.now().toString(36)}`

test.describe('登录与注册', () => {
  test('未输入用户名密码直接登录，显示红色错误提示', async ({ page }) => {
    await page.goto('/login.html')
    await page.click('#loginBtn')

    await expect(page.locator('#username-error')).toBeVisible()
    await expect(page.locator('#username-error')).toHaveText('请输入用户名')
    await expect(page.locator('#password-error')).toBeVisible()
    await expect(page.locator('#password-error')).toHaveText('请输入密码')
  })

  test('输入错误密码登录，提示"用户名或密码错误"', async ({ page, request }) => {
    const username = uniq('wp')
    const reg = await request.post(`${API}/register`, {
      data: { username, nickname: '测试用户', password: 'correct123' },
    })
    expect(reg.ok()).toBeTruthy()

    await page.goto('/login.html')
    await page.fill('#username', username)
    await page.fill('#password', 'wrong-password')
    await page.click('#loginBtn')

    await expect(page.locator('#password-error')).toHaveText('用户名或密码错误')
  })

  test('正确登录后跳转首页并显示本月收支概览', async ({ page, request }) => {
    const username = uniq('ok')
    const reg = await request.post(`${API}/register`, {
      data: { username, nickname: '测试用户', password: 'correct123' },
    })
    expect(reg.ok()).toBeTruthy()

    await page.goto('/login.html')
    await page.fill('#username', username)
    await page.fill('#password', 'correct123')
    await page.click('#loginBtn')

    await expect(page).toHaveURL(/dashboard\.html/)
    await expect(page.locator('.card').filter({ hasText: '本月收入' })).toBeVisible()
    await expect(page.locator('.card').filter({ hasText: '本月支出' })).toBeVisible()
  })

  test('注册新用户成功后自动进入首页', async ({ page }) => {
    const username = uniq('reg')

    await page.goto('/register.html')
    await page.fill('#username', username)
    await page.fill('#nickname', '新用户')
    await page.fill('#password', 'reg123456')
    await page.fill('#confirmPassword', 'reg123456')
    await page.click('#registerBtn')

    await expect(page).toHaveURL(/dashboard\.html/)
  })
})
