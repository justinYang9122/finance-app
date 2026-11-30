/**
 * 财务管家 - 前端核心模块功能测试（Vitest + jsdom）
 *
 * 覆盖：app.js 中的 Auth（注册/登录/登出）、Storage（本地存储）、Utils（工具函数）
 *
 * 说明：测试环境为 node，每个用例自行创建 jsdom 实例，
 *      通过参数显式注入 localStorage，避免与运行时全局存储冲突。
 */
import { describe, it, expect, beforeEach } from 'vitest'
import fs from 'fs'
import path from 'path'
import { JSDOM } from 'jsdom'

const appJs = fs.readFileSync(path.resolve(__dirname, '../../js/app.js'), 'utf-8')

// 每个用例创建独立的 jsdom（含 localStorage 与 window），互不影响
const freshDom = () => new JSDOM('', { url: 'http://localhost:3000' })
const loadApp = (dom) =>
  new Function('localStorage', 'window', appJs + '\nreturn { Router, Storage, Auth, Model, Utils };')(
    dom.window.localStorage,
    dom.window
  )

describe('Auth 认证模块', () => {
  let Auth, Storage, localStorage
  beforeEach(() => {
    const dom = freshDom()
    localStorage = dom.window.localStorage
    const mod = loadApp(dom)
    Auth = mod.Auth
    Storage = mod.Storage
  })

  it('hash 对相同输入产生相同结果，不同输入结果不同', () => {
    expect(Auth.hash('abc123')).toBe(Auth.hash('abc123'))
    expect(Auth.hash('abc123')).not.toBe(Auth.hash('abc124'))
  })

  it('注册成功后可以正常登录', () => {
    const reg = Auth.register('alice', 'password1')
    expect(reg.success).toBe(true)

    const bad = Auth.login('alice', 'wrong-pass')
    expect(bad.success).toBe(false)
    expect(bad.error).toBe('用户名或密码错误')

    const ok = Auth.login('alice', 'password1')
    expect(ok.success).toBe(true)
    expect(Storage.isLoggedIn()).toBe(true)
    expect(Storage.getCurrentUsername()).toBe('alice')
  })

  it('重复注册返回"用户名已存在"', () => {
    Auth.register('bob', 'password1')
    const dup = Auth.register('bob', 'password2')
    expect(dup.success).toBe(false)
    expect(dup.error).toBe('用户名已存在')
  })

  it('登出后清除当前会话', () => {
    Auth.register('carol', 'password1')
    Auth.login('carol', 'password1')
    Auth.logout()
    expect(Storage.isLoggedIn()).toBe(false)
  })
})

describe('Storage 本地存储模块', () => {
  let Storage, localStorage
  beforeEach(() => {
    const dom = freshDom()
    localStorage = dom.window.localStorage
    Storage = loadApp(dom).Storage
  })

  it('用户数据按用户名隔离存储', () => {
    localStorage.setItem('finance_currentUser', 'alice')
    Storage.saveUserData('transactions', [{ id: 1 }])
    expect(Storage.loadUserData('transactions')).toEqual([{ id: 1 }])

    // 切换用户后读取不到其他用户的数据
    localStorage.setItem('finance_currentUser', 'bob')
    expect(Storage.loadUserData('transactions')).toBeNull()
  })

  it('用户列表存取正常，损坏数据容错', () => {
    Storage.saveUsers({ alice: { password: 'xx' } })
    expect(Storage.getUsers()).toEqual({ alice: { password: 'xx' } })

    localStorage.setItem('finance_users', '{broken json')
    expect(Storage.getUsers()).toEqual({})
  })
})

describe('Utils 工具函数', () => {
  let Utils
  beforeEach(() => {
    Utils = loadApp(freshDom()).Utils
  })

  it('generateId 生成唯一 ID', () => {
    const ids = new Set(Array.from({ length: 100 }, () => Utils.generateId()))
    expect(ids.size).toBe(100)
  })

  it('calculateSummary 正确统计收入/支出/结余', () => {
    const date = new Date().toISOString().slice(0, 10)
    const txs = [
      { type: 'income', amount: 1000, date },
      { type: 'expense', amount: 300, date },
      { type: 'expense', amount: 200.5, date },
    ]
    const summary = Utils.calculateSummary(txs)
    expect(summary.income).toBe(1000)
    expect(summary.expense).toBe(500.5)
    expect(summary.balance).toBe(499.5)
  })

  it('filterCurrentMonth 只保留当月交易，且包含月末当天', () => {
    const now = new Date()
    const midMonth = { date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-05` }
    const lastDay = { date: `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()).padStart(2, '0')}` }
    const lastMonth = { date: '2020-01-15' }
    const txs = [midMonth, lastDay, lastMonth]
    const filtered = Utils.filterCurrentMonth(txs)
    expect(filtered).toHaveLength(2)
    expect(filtered).toContainEqual(midMonth)
    expect(filtered).toContainEqual(lastDay)
  })

  it('formatDate 支持 short/full 格式', () => {
    const d = '2026-05-06'
    expect(Utils.formatDate(d, 'short')).toBeTruthy()
    expect(Utils.formatDate(d, 'full')).toBeTruthy()
  })
})
