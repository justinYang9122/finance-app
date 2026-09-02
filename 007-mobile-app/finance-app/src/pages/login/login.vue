<template>
  <view class="login-page">
    <view class="login-container">
      <!-- 应用标题 -->
      <view class="title-wrap">
        <text class="app-title">财务管家</text>
      </view>

      <!-- 登录卡片 -->
      <view class="login-card">
        <text class="card-title">登录</text>

        <view class="form">
          <!-- 用户名 -->
          <view class="field">
            <text class="field-label">用户名</text>
            <input
              class="input-field"
              :class="{ 'input-error': usernameError }"
              v-model="username"
              type="text"
              placeholder="请输入用户名"
              placeholder-style="color:#A0A0A0"
            />
            <text v-if="usernameError" class="error-message">{{ usernameError }}</text>
          </view>

          <!-- 密码 -->
          <view class="field">
            <text class="field-label">密码</text>
            <input
              class="input-field"
              :class="{ 'input-error': passwordError }"
              v-model="password"
              type="password"
              placeholder="请输入密码"
              placeholder-style="color:#A0A0A0"
              @confirm="handleLogin"
            />
            <text v-if="passwordError" class="error-message">{{ passwordError }}</text>
          </view>

          <!-- 登录按钮 -->
          <button class="btn-primary login-btn" :class="{ 'btn-disabled': loading }" :disabled="loading" @click="handleLogin">
            <template v-if="loading"><view class="loading-spinner"></view>登录中...</template>
            <template v-else>登录</template>
          </button>
        </view>

        <!-- 注册入口 -->
        <view class="footer-text">
          <text>没有账号？</text>
          <text class="register-link" @click="goRegister">立即注册</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
/**
 * 财务管家 - 登录页
 * 与浏览器端 pages/login.html 功能一致
 */
import api from '@/common/api.js'
import { isLoggedIn } from '@/common/request.js'
import { showAlert } from '@/common/utils.js'

export default {
  data() {
    return {
      username: '',
      password: '',
      usernameError: '',
      passwordError: '',
      loading: false,
    }
  },
  onLoad() {
    // 检查是否已登录（与浏览器端 checkLogin 一致）
    if (isLoggedIn()) {
      uni.reLaunch({ url: '/pages/dashboard/dashboard' })
    }
  },
  methods: {
    // 跳转注册页
    goRegister() {
      uni.redirectTo({ url: '/pages/register/register' })
    },

    // 验证输入
    validate() {
      this.usernameError = ''
      this.passwordError = ''

      let valid = true
      if (!this.username.trim()) {
        this.usernameError = '请输入用户名'
        valid = false
      }
      if (!this.password) {
        this.passwordError = '请输入密码'
        valid = false
      }
      return valid
    },

    // 处理登录
    async handleLogin() {
      if (!this.validate()) return
      if (this.loading) return

      this.loading = true

      try {
        const data = await api.login({
          username: this.username.trim(),
          password: this.password,
        })

        if (data.success) {
          // 保存登录信息（与浏览器端一致的字段）
          uni.setStorageSync('token', data.data.token)
          uni.setStorageSync('userId', data.data.userId)
          uni.setStorageSync('username', data.data.username)
          uni.setStorageSync('nickname', data.data.nickname)
          uni.setStorageSync('theme', data.data.theme || 'light')

          // 跳转到首页
          uni.reLaunch({ url: '/pages/dashboard/dashboard' })
        } else {
          this.loading = false
          // 错误显示在密码下方
          this.passwordError = data.message || '用户名或密码错误'
        }
      } catch (error) {
        console.error('登录错误:', error)
        this.loading = false
        showAlert('网络错误，请检查后端服务是否运行')
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.login-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #E63946 0%, #C1121F 50%, #1A1A1A 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx;
  box-sizing: border-box;
}

.login-container {
  width: 100%;
  max-width: 720rpx;
}

/* 标题 */
.title-wrap {
  text-align: center;
  margin-bottom: 64rpx;
}

.app-title {
  font-size: 56rpx;
  font-weight: 700;
  color: #ffffff;
  text-shadow: 0 4rpx 8rpx rgba(0, 0, 0, 0.1);
}

/* 卡片 */
.login-card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 48rpx;
  box-shadow: 0 16rpx 64rpx rgba(198, 17, 31, 0.25);
}

.card-title {
  display: block;
  font-size: 40rpx;
  font-weight: 600;
  color: #1b1c1c;
  margin-bottom: 40rpx;
}

.form {
  display: flex;
  flex-direction: column;
  gap: 32rpx;
}

.login-btn {
  padding: 28rpx;
}

/* 底部注册入口 */
.footer-text {
  text-align: center;
  font-size: 28rpx;
  color: #837375;
  margin-top: 40rpx;
}

.register-link {
  color: #C1121F;
  font-weight: 500;
}
</style>
