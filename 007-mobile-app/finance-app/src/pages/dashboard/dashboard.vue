<template>
  <view class="dashboard-page">
    <!-- 顶部渐变区域 -->
    <view class="header-gradient rounded-b">
      <!-- 装饰圆 -->
      <view class="deco-circle deco-circle-1"></view>
      <view class="deco-circle deco-circle-2"></view>

      <!-- 标题 -->
      <view class="title-row">
        <view>
          <text class="app-title">财务管家</text>
          <text class="app-subtitle">{{ year }}年{{ month }}月</text>
        </view>
      </view>

      <!-- 概览卡片 -->
      <view class="overview-grid">
        <view class="card overview-card">
          <text class="overview-label">本月收入</text>
          <text class="overview-value overview-income">¥{{ formatNumber(income) }}</text>
        </view>
        <view class="card overview-card">
          <text class="overview-label">本月支出</text>
          <text class="overview-value overview-expense">¥{{ formatNumber(expense) }}</text>
        </view>
        <view class="card overview-card overview-card-wide">
          <text class="overview-label">本月结余</text>
          <text class="overview-value overview-balance">¥{{ formatNumber(balance) }}</text>
        </view>
      </view>
    </view>

    <!-- 分类支出 -->
    <view class="section">
      <text class="section-title">分类支出</text>
      <view class="card list-card">
        <view v-for="cat in topCategories" :key="cat.id" class="category-item">
          <text class="category-icon">{{ cat.icon || '📦' }}</text>
          <text class="category-name">{{ cat.name }}</text>
          <text class="category-amount">-¥{{ formatNumber(cat.total) }}</text>
        </view>
        <view v-if="topCategories.length === 0" class="empty-state">本月暂无支出</view>
      </view>
    </view>

    <!-- 最近记账 -->
    <view class="section">
      <text class="section-title">最近记账</text>
      <view class="card list-card">
        <view v-for="tx in recentTransactions" :key="tx.id" class="transaction-item">
          <view class="transaction-icon">
            <text>{{ tx.category_icon || '📦' }}</text>
          </view>
          <view class="transaction-info">
            <text class="transaction-name">{{ tx.category_name }}</text>
            <text class="transaction-date">{{ formatMonthDay(tx.transaction_date) }}</text>
          </view>
          <text class="transaction-amount" :class="tx.type_name === 'income' ? 'amount-income' : 'amount-expense'">{{ tx.type_name === 'income' ? '+' : '-' }}¥{{ formatNumber(tx.amount) }}</text>
        </view>
        <view v-if="recentTransactions.length === 0" class="empty-state">暂无记账记录</view>
      </view>
    </view>

    <!-- 底部导航 -->
    <bottom-nav active="dashboard" />
  </view>
</template>

<script>
/**
 * 财务管家 - 首页/仪表板
 * 与浏览器端 pages/dashboard.html 功能一致
 */
import api from '@/common/api.js'
import { isLoggedIn } from '@/common/request.js'
import { formatNumber, formatMonthDay } from '@/common/utils.js'
import BottomNav from '@/components/bottom-nav.vue'

export default {
  components: { BottomNav },
  data() {
    const now = new Date()
    return {
      year: now.getFullYear(),
      month: now.getMonth() + 1,
      // 初始占位数据（与浏览器端静态示例一致，接口返回后替换）
      income: 12000,
      expense: 8500,
      balance: 3500,
      topCategories: [
        { id: 1, icon: '🍚', name: '餐饮', total: 2500 },
        { id: 2, icon: '🛒', name: '购物', total: 2000 },
        { id: 3, icon: '🚗', name: '交通', total: 1200 },
      ],
      recentTransactions: [
        { id: 1, category_icon: '🍚', category_name: '餐饮', transaction_date: '2026-04-29', type_name: 'expense', amount: 58 },
        { id: 2, category_icon: '🚗', category_name: '交通', transaction_date: '2026-04-28', type_name: 'expense', amount: 26 },
        { id: 3, category_icon: '🛒', category_name: '购物', transaction_date: '2026-04-27', type_name: 'income', amount: 199 },
      ],
    }
  },
  onLoad() {
    // 检查登录状态
    if (!isLoggedIn()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.loadHomeData()
  },
  methods: {
    formatNumber,
    formatMonthDay,

    // 加载首页数据
    async loadHomeData() {
      try {
        const data = await api.getHome(this.year, this.month)

        if (data.success) {
          const d = data.data
          // 更新概览卡片
          this.income = d.income
          this.expense = d.expense
          this.balance = d.balance

          // 更新月份
          this.year = d.year
          this.month = d.month

          // 更新分类支出（为空时展示空状态，浏览器端此处会残留示例数据，这里做了修正）
          this.topCategories = d.topCategories || []

          // 更新最近记账
          this.recentTransactions = d.recentTransactions || []
        }
      } catch (error) {
        console.error('加载首页数据失败:', error)
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.dashboard-page {
  min-height: 100vh;
  background: #ffffff;
  padding-bottom: 180rpx;
}

/* ============ 顶部渐变区域 ============ */
.rounded-b {
  padding-bottom: 96rpx;
  border-radius: 0 0 48rpx 48rpx;
}

/* 装饰圆 */
.deco-circle {
  position: absolute;
  background: rgba(255, 255, 255, 0.3);
  border-radius: 50%;
}

.deco-circle-1 {
  top: -100rpx;
  right: -60rpx;
  width: 400rpx;
  height: 400rpx;
}

.deco-circle-2 {
  bottom: -60rpx;
  left: -40rpx;
  width: 300rpx;
  height: 300rpx;
  background: rgba(255, 255, 255, 0.2);
}

/* 标题 */
.title-row {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 32rpx;
}

.app-title {
  display: block;
  font-size: 48rpx;
  font-weight: 700;
  color: #ffffff;
}

.app-subtitle {
  display: block;
  color: rgba(255, 255, 255, 0.8);
  font-size: 28rpx;
  margin-top: 8rpx;
}

/* ============ 概览卡片 ============ */
.overview-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 24rpx;
  margin-top: 32rpx;
}

.overview-card {
  flex: 1;
  min-width: 200rpx;
  padding: 32rpx;
}

.overview-card-wide {
  flex-basis: 100%;
}

.overview-label {
  display: block;
  font-size: 24rpx;
  color: #8e8e8e;
}

.overview-value {
  display: block;
  font-size: 40rpx;
  font-weight: 700;
  margin-top: 4rpx;
}

.overview-income {
  color: #7dd3c0;
}

.overview-expense {
  color: #ffa09b;
}

.overview-balance {
  font-size: 48rpx;
  color: #C1121F;
}

/* ============ 分区 ============ */
.section {
  padding: 0 40rpx;
  margin-top: 48rpx;
}

.section-title {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  color: #1b1c1c;
  margin-bottom: 24rpx;
}

.list-card {
  display: flex;
  flex-direction: column;
  gap: 20rpx;
}

/* ============ 分类项 ============ */
.category-item {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 20rpx 24rpx;
  background: #FDECEC;
  border-radius: 24rpx;
}

.category-icon {
  font-size: 40rpx;
}

.category-name {
  flex: 1;
  font-size: 28rpx;
}

.category-amount {
  font-size: 28rpx;
  font-weight: 600;
  color: #ffa09b;
}

/* ============ 记账项 ============ */
.transaction-item {
  display: flex;
  align-items: center;
  padding: 28rpx 0;
  border-bottom: 2rpx solid #efeded;
}

.transaction-item:last-child {
  border-bottom: none;
}

.transaction-icon {
  width: 80rpx;
  height: 80rpx;
  background: #FDECEC;
  border-radius: 24rpx;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 40rpx;
  margin-right: 24rpx;
  flex-shrink: 0;
}

.transaction-info {
  flex: 1;
}

.transaction-name {
  display: block;
  font-size: 28rpx;
  font-weight: 500;
}

.transaction-date {
  display: block;
  font-size: 24rpx;
  color: #8e8e8e;
}

.transaction-amount {
  font-size: 28rpx;
  font-weight: 600;
}

.amount-income {
  color: #7dd3c0;
}

.amount-expense {
  color: #ffa09b;
}
</style>
