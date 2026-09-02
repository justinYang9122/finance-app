<template>
  <view class="register-page">
    <view class="register-container">
      <!-- 应用标题 -->
      <view class="title-wrap">
        <text class="app-title">财务管家</text>
      </view>

      <!-- 注册卡片 -->
      <view class="register-card">
        <text class="card-title">创建账号</text>

        <view class="form">
          <!-- 用户名 -->
          <view class="field">
            <text class="field-label">用户名</text>
            <input
              class="input-field"
              :class="{ 'input-error': usernameError }"
              v-model="username"
              type="text"
              placeholder="3-20字符"
              placeholder-style="color:#A0A0A0"
            />
            <text v-if="usernameError" class="error-message">{{ usernameError }}</text>
          </view>

          <!-- 昵称（可选） -->
          <view class="field">
            <text class="field-label">昵称（可选）</text>
            <input
              class="input-field"
              v-model="nickname"
              type="text"
              placeholder="你的昵称"
              placeholder-style="color:#A0A0A0"
            />
          </view>

          <!-- 密码 -->
          <view class="field">
            <text class="field-label">密码</text>
            <input
              class="input-field"
              :class="{ 'input-error': passwordError }"
              v-model="password"
              type="password"
              placeholder="6-20字符"
              placeholder-style="color:#A0A0A0"
            />
            <text v-if="passwordError" class="error-message">{{ passwordError }}</text>
          </view>

          <!-- 确认密码 -->
          <view class="field">
            <text class="field-label">确认密码</text>
            <input
              class="input-field"
              :class="{ 'input-error': confirmError }"
              v-model="confirmPassword"
              type="password"
              placeholder="再次输入密码"
              placeholder-style="color:#A0A0A0"
              @confirm="handleRegister"
            />
            <text v-if="confirmError" class="error-message">{{ confirmError }}</text>
          </view>

          <!-- 注册按钮 -->
          <button class="btn-primary register-btn" :class="{ 'btn-disabled': loading }" :disabled="loading" @click="handleRegister">
            <template v-if="loading"><view class="loading-spinner"></view>注册中...</template>
            <template v-else>注册</template>
          </button>

          <!-- 成功提示 -->
          <text v-if="successMsg" class="success-message">{{ successMsg }}</text>
        </view>

        <!-- 登录入口 -->
        <view class="footer-text">
          <text>已有账号？</text>
          <text class="login-link" @click="goLogin">立即登录</text>
        </view>
      </view>
    </view>
  </view>
</template>

<script>
/**
 * 财务管家 - 注册页
 * 与浏览器端 pages/register.html 功能一致
 */
import api from '@/common/api.js'
import { isLoggedIn } from '@/common/request.js'
import { showAlert } from '@/common/utils.js'

export default {
  data() {
    return {
      username: '',
      nickname: '',
      password: '',
      confirmPassword: '',
      usernameError: '',
      passwordError: '',
      confirmError: '',
      successMsg: '',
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
    // 跳转登录页
    goLogin() {
      uni.redirectTo({ url: '/pages/login/login' })
    },

    // 验证输入
    validate() {
      this.usernameError = ''
      this.passwordError = ''
      this.confirmError = ''

      let valid = true
      if (!this.username.trim() || this.username.length < 3) {
        this.usernameError = '用户名需至少3个字符'
        valid = false
      }
      if (!this.password || this.password.length < 6) {
        this.passwordError = '密码需至少6个字符'
        valid = false
      }
      if (this.password !== this.confirmPassword) {
        this.confirmError = '两次密码输入不一致'
        valid = false
      }
      return valid
    },

    // 处理注册
    async handleRegister() {
      if (!this.validate()) return
      if (this.loading) return

      this.loading = true

      try {
        const data = await api.register({
          username: this.username.trim(),
          nickname: this.nickname.trim() || this.username.trim(),
          password: this.password,
        })

        if (data.success) {
          // 显示成功消息
          this.successMsg = '注册成功！正在跳转...'

          // 保存登录信息（注册接口直接返回 token，与浏览器端一致）
          uni.setStorageSync('token', data.data.token)
          uni.setStorageSync('userId', data.data.userId)
          uni.setStorageSync('username', data.data.username)
          uni.setStorageSync('nickname', data.data.nickname)

          // 1秒后跳转到首页
          setTimeout(() => {
            uni.reLaunch({ url: '/pages/dashboard/dashboard' })
          }, 1000)
        } else {
          this.loading = false
          // 错误显示在用户名下方
          this.usernameError = data.message || '注册失败'
        }
      } catch (error) {
        console.error('注册错误:', error)
        this.loading = false
        showAlert('网络错误，请检查后端服务是否运行')
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.register-page {
  min-height: 100vh;
  background: linear-gradient(135deg, #E63946 0%, #C1121F 50%, #1A1A1A 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 32rpx;
  box-sizing: border-box;
}

.register-container {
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
.register-card {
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

.register-btn {
  padding: 28rpx;
}

/* 底部登录入口 */
.footer-text {
  text-align: center;
  font-size: 28rpx;
  color: #837375;
  margin-top: 40rpx;
}

.login-link {
  color: #C1121F;
  font-weight: 500;
}
</style>
