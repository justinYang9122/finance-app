/**
 * 财务管家 - 全局配置
 */

// ============ API 基础地址 ============
// 与浏览器端使用同一套后端服务（Node.js + Express + MySQL，端口 3001）
//
// 【H5 开发调试】直接用 localhost 即可（后端已开启 CORS）
// 【iOS/Android 真机调试】手机无法访问电脑的 localhost，
//    需改为电脑的局域网 IP，例如：http://192.168.1.100:3001/api
//    （手机与电脑需在同一 WiFi 下；执行 npm run dev:app 后，
//      用 HBuilderX 真机运行，或打包自定义基座）
// 【生产环境】改为线上 HTTPS 域名，例如：https://api.example.com/api
//    （微信小程序正式发布要求在小程序后台配置合法 request 域名）
const API_BASE = 'http://localhost:3001/api'

export default {
  API_BASE,
}
