<template>
  <view class="settings-page">
    <!-- 顶部 -->
    <view class="header-gradient rounded-b">
      <text class="header-title">设置</text>
    </view>

    <view class="content">
      <!-- 用户信息 -->
      <view class="card user-card">
        <view class="avatar" @click="chooseAvatar">
          <image v-if="avatarUrl" :src="avatarUrl" class="avatar-img" mode="aspectFill"></image>
          <!-- 未设置头像时显示白色人形占位 -->
          <view v-else class="avatar-placeholder">
            <view class="person-head"></view>
            <view class="person-body"></view>
          </view>
        </view>
        <view class="user-info">
          <text class="user-nickname">{{ nickname }}</text>
          <text class="user-join-date">注册于 {{ joinDate }}</text>
        </view>
      </view>

      <!-- 设置列表 -->
      <view class="card setting-list">
        <view class="setting-item" @click="goPage('/pages/account/account')">
          <text class="setting-text">账户管理</text>
        </view>
        <view class="setting-item" @click="goPage('/pages/category/category')">
          <text class="setting-text">分类管理</text>
        </view>
      </view>

      <!-- 退出登录 -->
      <button class="btn-logout" @click="handleLogout">退出登录</button>
    </view>

    <!-- 底部导航 -->
    <bottom-nav active="settings" />
  </view>
</template>

<script>
/**
 * 财务管家 - 设置页
 * 与浏览器端 pages/settings.html 功能一致
 * 头像仅本地保存（与浏览器端行为一致，不上传服务器）
 */
import api from '@/common/api.js'
import { isLoggedIn } from '@/common/request.js'
import { formatFullDate, fileToBase64, showConfirm, showToast } from '@/common/utils.js'
import BottomNav from '@/components/bottom-nav.vue'

export default {
  components: { BottomNav },
  data() {
    return {
      nickname: '用户名',
      joinDate: '',
      avatarUrl: '',
    }
  },
  onLoad() {
    // 检查登录状态
    if (!isLoggedIn()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    // 加载已保存的本地头像
    const savedAvatar = uni.getStorageSync('user_avatar')
    if (savedAvatar) {
      this.avatarUrl = savedAvatar
    }
  },
  onShow() {
    if (isLoggedIn()) {
      this.loadUserInfo()
    }
  },
  methods: {
    // 跳转子页面
    goPage(url) {
      uni.navigateTo({ url })
    },

    // 加载用户信息
    async loadUserInfo() {
      try {
        const data = await api.getUser()

        if (data.success) {
          this.nickname = data.data.nickname || data.data.username
          this.joinDate = data.data.created_at
            ? formatFullDate(data.data.created_at)
            : formatFullDate(new Date().toISOString())

          if (data.data.avatar_url) {
            this.avatarUrl = data.data.avatar_url
          }
        }
      } catch (error) {
        console.error('加载用户信息失败:', error)
      }
    },

    // 选择头像（本地预览并保存，与浏览器端一致）
    chooseAvatar() {
      uni.chooseImage({
        count: 1,
        success: async (res) => {
          const filePath = res.tempFilePaths[0]
          const fileObj = res.tempFiles && res.tempFiles[0]
          // 转 base64 保存到本地（等价于浏览器端的 localStorage）
          const base64 = await fileToBase64(filePath, fileObj)
          if (base64) {
            this.avatarUrl = base64
            uni.setStorageSync('user_avatar', base64)
          } else {
            // 不支持转 base64 时直接保存临时路径
            this.avatarUrl = filePath
            uni.setStorageSync('user_avatar', filePath)
          }
        },
      })
    },

    // 退出登录
    async handleLogout() {
      const confirmed = await showConfirm('确定要退出登录吗？')
      if (!confirmed) return

      // 清除本地存储（与浏览器端一致）
      uni.removeStorageSync('token')
      uni.removeStorageSync('userId')
      uni.removeStorageSync('username')
      uni.removeStorageSync('nickname')
      uni.removeStorageSync('theme')

      // 跳转到登录页
      uni.reLaunch({ url: '/pages/login/login' })
    },
  },
}
</script>

<style lang="scss" scoped>
.settings-page {
  min-height: 100vh;
  background: #ffffff;
  padding-bottom: 180rpx;
}

.rounded-b {
  padding-bottom: 64rpx;
  border-radius: 0 0 32rpx 32rpx;
}

.content {
  padding: 40rpx;
}

/* ============ 用户信息 ============ */
.user-card {
  display: flex;
  align-items: center;
  gap: 32rpx;
  margin-bottom: 32rpx;
}

.avatar {
  width: 112rpx;
  height: 112rpx;
  border-radius: 50%;
  overflow: hidden;
  flex-shrink: 0;
  background: linear-gradient(135deg, #E63946 0%, #1A1A1A 100%);
  display: flex;
  align-items: center;
  justify-content: center;
}

.avatar-img {
  width: 100%;
  height: 100%;
}

/* 人形占位图标（白色，等价于浏览器端 Material person 图标） */
.avatar-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
}

.person-head {
  width: 36rpx;
  height: 36rpx;
  border-radius: 50%;
  background: #ffffff;
  margin-bottom: 8rpx;
}

.person-body {
  width: 56rpx;
  height: 28rpx;
  border-radius: 28rpx 28rpx 0 0;
  background: #ffffff;
}

.user-nickname {
  display: block;
  font-weight: 600;
  color: #1b1c1c;
  font-size: 32rpx;
}

.user-join-date {
  display: block;
  font-size: 28rpx;
  color: #8e8e8e;
  margin-top: 4rpx;
}

/* ============ 设置列表 ============ */
.setting-list {
  margin-bottom: 32rpx;
  padding: 0 32rpx;
}

.setting-item {
  display: flex;
  align-items: center;
  padding: 28rpx 0;
  border-bottom: 2rpx solid #efeded;
}

.setting-item:last-child {
  border-bottom: none;
}

.setting-text {
  flex: 1;
  color: #1b1c1c;
  font-size: 30rpx;
}

/* ============ 退出登录 ============ */
.btn-logout {
  width: 100%;
  box-sizing: border-box;
  padding: 28rpx;
  background: rgba(255, 160, 155, 0.1);
  color: #ffa09b;
  font-weight: 600;
  font-size: 30rpx;
  line-height: 1.4;
  border-radius: 24rpx;
  border: none;
  margin: 0;
}

.btn-logout::after {
  border: none;
}
</style>
