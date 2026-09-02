<template>
  <view>
    <!-- 悬浮按钮（记一笔） -->
    <view class="fab-button" @click="goAddRecord">
      <text class="fab-plus">+</text>
    </view>

    <!-- 底部导航 -->
    <view class="bottom-nav">
      <view
        v-for="item in navItems"
        :key="item.key"
        class="nav-item"
        :class="{ active: active === item.key }"
        @click="switchTab(item.key)"
      >
        <text class="nav-label">{{ item.label }}</text>
      </view>
      <!-- 中间占位，给悬浮按钮留出位置 -->
      <view class="nav-spacer"></view>
    </view>
  </view>
</template>

<script>
/**
 * 财务管家 - 底部导航组件（与浏览器端布局一致）
 * 首页 | 统计 | [悬浮+] | 明细 | 设置
 */
export default {
  name: 'BottomNav',
  props: {
    // 当前激活的 Tab：dashboard / statistics / transaction-history / settings
    active: {
      type: String,
      default: '',
    },
  },
  data() {
    return {
      navItems: [
        { key: 'dashboard', label: '首页', url: '/pages/dashboard/dashboard' },
        { key: 'statistics', label: '统计', url: '/pages/statistics/statistics' },
        { key: 'transaction-history', label: '明细', url: '/pages/transaction-history/transaction-history' },
        { key: 'settings', label: '设置', url: '/pages/settings/settings' },
      ],
    }
  },
  methods: {
    // 切换 Tab（等价于浏览器端整页跳转）
    switchTab(key) {
      const item = this.navItems.find((i) => i.key === key)
      if (item) {
        uni.reLaunch({ url: item.url })
      }
    },
    // 点击悬浮按钮 → 记一笔
    goAddRecord() {
      uni.navigateTo({ url: '/pages/add-record/add-record' })
    },
  },
}
</script>

<style lang="scss" scoped>
/* 悬浮按钮：固定底部居中（与浏览器端 bottom:10px 一致） */
.fab-button {
  position: fixed;
  bottom: 20rpx;
  left: 50%;
  transform: translateX(-50%);
  width: 112rpx;
  height: 112rpx;
  background: linear-gradient(135deg, #E63946 0%, #C1121F 100%);
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 16rpx 40rpx rgba(198, 17, 31, 0.4);
  z-index: 100;
}

.fab-plus {
  color: #ffffff;
  font-size: 56rpx;
  font-weight: 400;
  line-height: 1;
  margin-top: -4rpx;
}

/* 底部导航：白色背景 + 顶部细线
   5 等分布局：首页 | 统计 | [占位] | 明细 | 设置 各占 1/5 屏宽，
   保证四个文字项中心点间距完全相等，中间格上方悬浮"+"按钮 */
.bottom-nav {
  position: fixed;
  bottom: 0;
  left: 0;
  right: 0;
  background: #ffffff;
  border-top: 2rpx solid #efeded;
  display: flex;
  align-items: center;
  padding: 24rpx 0;
  padding-bottom: calc(24rpx + constant(safe-area-inset-bottom));
  padding-bottom: calc(24rpx + env(safe-area-inset-bottom));
  z-index: 50;
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4rpx;
  font-size: 24rpx;
  color: #8e8e8e;
  transition: all 0.2s ease;
}

.nav-item.active {
  color: #C1121F;
}

/* 选中态胶囊：包住文字的小块高亮 */
.nav-item.active .nav-label {
  background: #FDECEC;
  border-radius: 24rpx;
  padding: 16rpx 24rpx;
}

.nav-label {
  padding: 16rpx 24rpx;
  border-radius: 24rpx;
  transition: all 0.2s ease;
}

/* 中间占位格：与其余四项等宽（1/5 屏宽），悬浮按钮浮于其上方 */
.nav-spacer {
  flex: 1;
}
</style>
