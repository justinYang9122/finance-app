/**
 * 财务管家 - 工具函数
 * 与浏览器端 js/app.js 中的 Utils 保持一致
 */

// 解析日期字符串（跨端安全版）
export function parseDate(dateStr) {
  if (!dateStr) return new Date()
  let s = String(dateStr)
  // 若为 ISO 格式（含时间部分），只取日期字面部分，两个原因：
  // 1) "斜杠+时间"混合格式（如 2026/08/18T16:00:00.000Z）在 iOS 的 JSCore
  //    会解析失败返回 Invalid Date，导致界面显示 NaN/NaN；
  // 2) ISO 字符串带时区偏移，直接 new Date 在东八区会显示晚一天
  const tIndex = s.indexOf('T')
  if (tIndex !== -1) {
    s = s.slice(0, tIndex)
  }
  // 纯日期 'YYYY-MM-DD'：iOS 不支持直接 new Date，需替换为 '/'
  return new Date(s.replace(/-/g, '/'))
}

// 千分位格式化（跨端等价于 toLocaleString('zh-CN')）
export function formatNumber(num) {
  const n = parseFloat(num) || 0
  const isInt = Number.isInteger(n)
  const str = isInt ? n.toString() : n.toFixed(2).replace(/\.?0+$/, '')
  const parts = str.split('.')
  parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',')
  return parts.join('.')
}

// 格式化金额
export function formatMoney(amount) {
  return '¥' + formatNumber(amount)
}

// 格式化日期（短格式：M/D）
export function formatMonthDay(dateStr) {
  const d = parseDate(dateStr)
  return d.getMonth() + 1 + '/' + d.getDate()
}

// 格式化日期（注册时间：YYYY/M/D）
export function formatFullDate(dateStr) {
  const d = parseDate(dateStr)
  return d.getFullYear() + '/' + (d.getMonth() + 1) + '/' + d.getDate()
}

// 生成ID（本地临时使用）
export function generateId() {
  return Date.now() + Math.random().toString(36).substr(2, 9)
}

/**
 * 弹出提示（等价于浏览器端的 alert）
 */
export function showAlert(message) {
  return uni.showModal({
    title: '提示',
    content: message,
    showCancel: false,
  })
}

/**
 * 确认弹窗（等价于浏览器端的 confirm）
 * @returns {Promise<boolean>} 用户是否点击确定
 */
export function showConfirm(message) {
  return new Promise((resolve) => {
    uni.showModal({
      title: '提示',
      content: message,
      success: (res) => {
        resolve(!!res.confirm)
      },
      fail: () => resolve(false),
    })
  })
}

/**
 * 轻提示（等价于浏览器端的 Toast）
 */
export function showToast(title, icon = 'none') {
  uni.showToast({ title, icon, duration: 2000 })
}

/**
 * 将本地图片路径转换为 base64 DataURL（用于头像本地持久化）
 * 各平台实现不同：H5 用 FileReader，小程序用文件系统，App 用 plus.io
 */
export function fileToBase64(filePath, fileObj) {
  return new Promise((resolve) => {
    // #ifdef H5
    if (fileObj && typeof FileReader !== 'undefined') {
      const reader = new FileReader()
      reader.onload = () => resolve(reader.result)
      reader.onerror = () => resolve('')
      reader.readAsDataURL(fileObj)
    } else {
      resolve('')
    }
    // #endif

    // #ifdef MP-WEIXIN
    if (wx.getFileSystemManager) {
      wx.getFileSystemManager().readFile({
        filePath,
        encoding: 'base64',
        success: (res) => resolve('data:image/jpeg;base64,' + res.data),
        fail: () => resolve(''),
      })
    } else {
      resolve('')
    }
    // #endif

    // #ifdef APP-PLUS
    if (typeof plus !== 'undefined' && plus.io) {
      plus.io.resolveLocalFileSystemURL(
        filePath,
        (entry) => {
          entry.file(
            (file) => {
              const reader = new plus.io.FileReader()
              reader.onloadend = (e) => resolve(e.target.result)
              reader.readAsDataURL(file)
            },
            () => resolve('')
          )
        },
        () => resolve('')
      )
    } else {
      resolve('')
    }
    // #endif
  })
}

export default {
  parseDate,
  formatNumber,
  formatMoney,
  formatMonthDay,
  formatFullDate,
  generateId,
  showAlert,
  showConfirm,
  showToast,
  fileToBase64,
}
