/**
 * 财务管家 - 浏览器端页面结构测试（Vitest + jsdom）
 *
 * 覆盖：9 个页面的文档结构与关键元素（表单、按钮、图表容器、导航入口）
 */
import { describe, it, expect } from 'vitest'
import fs from 'fs'
import path from 'path'
import { JSDOM } from 'jsdom'

const PAGES_DIR = path.resolve(__dirname, '../../pages')
const loadPage = (name) => {
  const html = fs.readFileSync(path.join(PAGES_DIR, name), 'utf-8')
  return new JSDOM(html).window.document
}

const ALL_PAGES = [
  'login.html',
  'register.html',
  'dashboard.html',
  'add_record.html',
  'statistics.html',
  'transaction_history.html',
  'settings.html',
  'account.html',
  'category.html',
]

describe('浏览器端页面结构', () => {
  it.each(ALL_PAGES)('%s 是完整的 HTML 文档', (name) => {
    const doc = loadPage(name)
    expect(doc.doctype).not.toBeNull()
    expect(doc.querySelector('html')).not.toBeNull()
    expect(doc.title).toBeTruthy()
  })

  it('login.html 包含用户名/密码输入框与登录按钮', () => {
    const doc = loadPage('login.html')
    expect(doc.getElementById('username')).not.toBeNull()
    expect(doc.getElementById('password')).not.toBeNull()
    expect(doc.getElementById('loginBtn')).not.toBeNull()
    expect(doc.querySelector('.error-message')).not.toBeNull()
  })

  it('register.html 包含完整注册表单与注册按钮', () => {
    const doc = loadPage('register.html')
    expect(doc.getElementById('username')).not.toBeNull()
    expect(doc.getElementById('nickname')).not.toBeNull()
    expect(doc.getElementById('password')).not.toBeNull()
    expect(doc.getElementById('confirmPassword')).not.toBeNull()
    expect(doc.getElementById('registerBtn')).not.toBeNull()
  })

  it('dashboard.html 包含本月收支概览与记账入口', () => {
    const doc = loadPage('dashboard.html')
    const text = doc.body.textContent
    expect(text).toContain('本月收入')
    expect(text).toContain('本月支出')
    expect(text).toContain('本月结余')
    expect(doc.querySelector('a[href="add_record.html"]')).not.toBeNull()
  })

  it('add_record.html 包含收支切换/金额输入/保存按钮', () => {
    const doc = loadPage('add_record.html')
    expect(doc.getElementById('expenseBtn')).not.toBeNull()
    expect(doc.getElementById('incomeBtn')).not.toBeNull()
    expect(doc.getElementById('categoryGrid')).not.toBeNull()
    expect(doc.getElementById('amountInput')).not.toBeNull()
    expect(doc.getElementById('saveBtn')).not.toBeNull()
  })

  it('statistics.html 包含支出分类与收支趋势两个图表容器', () => {
    const doc = loadPage('statistics.html')
    expect(doc.getElementById('expenseChart')).not.toBeNull()
    expect(doc.getElementById('trendChart')).not.toBeNull()
  })

  it('transaction_history.html 包含交易明细列表与筛选', () => {
    const doc = loadPage('transaction_history.html')
    expect(doc.body.textContent).toContain('明细')
    expect(doc.querySelector('#transactionList, .transaction-list, .list-container')).not.toBeNull()
  })

  it('settings/account/category 页面包含管理与退出入口', () => {
    expect(loadPage('settings.html').body.textContent).toContain('退出')
    expect(loadPage('account.html').body.textContent).toContain('账户')
    expect(loadPage('category.html').body.textContent).toContain('分类')
  })
})
