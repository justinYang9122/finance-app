/**
 * 财务管家 - API 接口定义
 * 与浏览器端后端接口一一对应（003-frontend/backend/server.js）
 */
import { request } from './request.js'

export const api = {
  // ============ 用户 ============
  // 登录
  login: (data) => request({ url: '/login', method: 'POST', data }),
  // 注册
  register: (data) => request({ url: '/register', method: 'POST', data }),
  // 获取用户信息
  getUser: () => request({ url: '/user' }),

  // ============ 账户 ============
  // 账户列表
  getAccounts: () => request({ url: '/accounts' }),
  // 添加账户
  addAccount: (data) => request({ url: '/accounts', method: 'POST', data }),
  // 更新账户
  updateAccount: (id, data) => request({ url: `/accounts/${id}`, method: 'PUT', data }),
  // 删除账户
  deleteAccount: (id) => request({ url: `/accounts/${id}`, method: 'DELETE' }),

  // ============ 分类 ============
  // 分类列表（type: expense | income）
  getCategories: (type) => request({ url: `/categories?type=${type}` }),
  // 添加分类
  addCategory: (data) => request({ url: '/categories', method: 'POST', data }),
  // 更新分类
  updateCategory: (id, data) => request({ url: `/categories/${id}`, method: 'PUT', data }),
  // 删除分类
  deleteCategory: (id) => request({ url: `/categories/${id}`, method: 'DELETE' }),

  // ============ 交易记录 ============
  // 添加交易
  addTransaction: (data) => request({ url: '/transactions', method: 'POST', data }),
  // 首页数据（本月收支、分类排行、最近记录）
  getHome: (year, month) => request({ url: `/home?year=${year}&month=${month}` }),
  // 统计数据（年度收支、分类统计、月度趋势）
  getStatistics: (year) => request({ url: `/statistics?year=${year}` }),
  // 交易明细（分页，type: all | expense | income）
  getTransactions: (page, pageSize, type) =>
    request({ url: `/transactions?page=${page}&pageSize=${pageSize}&type=${type}` }),
  // 删除交易
  deleteTransaction: (id) => request({ url: `/transactions/${id}`, method: 'DELETE' }),
}

export default api
