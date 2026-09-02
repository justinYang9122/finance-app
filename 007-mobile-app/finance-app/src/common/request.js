/**
 * 财务管家 - 网络请求封装
 * 统一携带 JWT Token、统一返回后端 JSON 结构 { success, message, data }
 */
import config from './config.js'

// 获取当前 Token
export function getToken() {
  return uni.getStorageSync('token') || ''
}

// 是否已登录
export function isLoggedIn() {
  return !!getToken()
}

/**
 * 发起请求
 * @param {Object} options { url, method, data, header }
 * @returns {Promise} 后端响应 JSON
 */
export function request(options) {
  return new Promise((resolve, reject) => {
    uni.request({
      url: config.API_BASE + options.url,
      method: options.method || 'GET',
      data: options.data || {},
      header: {
        'Content-Type': 'application/json',
        ...(getToken() ? { Authorization: 'Bearer ' + getToken() } : {}),
        ...(options.header || {}),
      },
      success: (res) => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
          resolve(res.data)
        } else {
          // 非 2xx：后端一般也返回 { success: false, message }
          resolve(res.data || { success: false, message: '请求失败' })
        }
      },
      fail: (err) => {
        console.error('网络请求失败:', err)
        reject(err)
      },
    })
  })
}

export default {
  request,
  getToken,
  isLoggedIn,
}
