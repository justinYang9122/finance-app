<template>
  <view class="history-page">
    <!-- 顶部 -->
    <view class="header-gradient rounded-b">
      <text class="header-title">交易明细</text>
    </view>

    <!-- 筛选 -->
    <view class="filter-row">
      <view
        class="chip"
        :class="{ active: currentFilter === 'all' }"
        @click="filterByType('all')"
      >全部</view>
      <view
        class="chip"
        :class="{ active: currentFilter === 'expense' }"
        @click="filterByType('expense')"
      >支出</view>
      <view
        class="chip"
        :class="{ active: currentFilter === 'income' }"
        @click="filterByType('income')"
      >收入</view>
    </view>

    <!-- 交易列表（按月份分组） -->
    <view class="list-wrap">
      <view v-for="(group, monthKey) in groupedTransactions" :key="monthKey" class="month-group">
        <text class="month-label">{{ monthKey }}</text>
        <view class="card list-card">
          <view v-for="tx in group" :key="tx.id" class="transaction-item">
            <view class="transaction-icon">
              <text>{{ tx.category_icon || '📦' }}</text>
            </view>
            <view class="transaction-info">
              <text class="transaction-name">{{ tx.category_name }}</text>
              <text class="transaction-date">{{ formatMonthDay(tx.transaction_date) }}{{ tx.account_name ? ' · ' + tx.account_name : '' }}</text>
            </view>
            <text class="transaction-amount" :class="tx.type_name === 'income' ? 'amount-income' : 'amount-expense'">{{ tx.type_name === 'income' ? '+' : '-' }}¥{{ formatNumber(tx.amount) }}</text>
          </view>
        </view>
      </view>

      <!-- 空状态 -->
      <view v-if="allTransactions.length === 0 && !isLoading" class="empty-state">暂无交易记录</view>
    </view>

    <!-- 加载中 -->
    <view v-if="isLoading" class="loading">
      <view class="loading-spinner-pink"></view>加载中...
    </view>

    <!-- 没有更多 -->
    <view v-if="!hasMore && allTransactions.length > 0" class="loading">没有更多了</view>

    <!-- 底部导航 -->
    <bottom-nav active="transaction-history" />
  </view>
</template>

<script>
/**
 * 财务管家 - 交易明细
 * 与浏览器端 pages/transaction_history.html 功能一致（筛选 + 无限滚动分页）
 */
import api from '@/common/api.js'
import { isLoggedIn } from '@/common/request.js'
import { formatNumber, formatMonthDay, parseDate } from '@/common/utils.js'
import BottomNav from '@/components/bottom-nav.vue'

const PAGE_SIZE = 20

export default {
  components: { BottomNav },
  data() {
    return {
      currentFilter: 'all',
      currentPage: 1,
      hasMore: true,
      isLoading: false,
      allTransactions: [],
    }
  },
  computed: {
    // 按月份分组（最新月份在前，与浏览器端渲染顺序一致）
    groupedTransactions() {
      // 客户端筛选（与浏览器端一致）
      let filtered = this.allTransactions
      if (this.currentFilter !== 'all') {
        filtered = this.allTransactions.filter((tx) => tx.type_name === this.currentFilter)
      }

      const grouped = {}
      filtered.forEach((tx) => {
        const d = parseDate(tx.transaction_date)
        const monthKey = d.getFullYear() + '年' + (d.getMonth() + 1) + '月'
        if (!grouped[monthKey]) {
          grouped[monthKey] = []
        }
        grouped[monthKey].push(tx)
      })

      // 按月份键排序（升序），渲染时倒序输出最新的在前
      const ordered = {}
      Object.keys(grouped)
        .sort()
        .reverse()
        .forEach((key) => {
          ordered[key] = grouped[key]
        })
      return ordered
    },
  },
  onLoad() {
    // 检查登录状态
    if (!isLoggedIn()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.loadTransactions()
  },
  // 页面滚动到底部 → 加载更多（与浏览器端无限滚动一致）
  onReachBottom() {
    this.loadMoreTransactions()
  },
  methods: {
    formatNumber,
    formatMonthDay,

    // 切换筛选类型
    filterByType(type) {
      if (this.currentFilter === type) return
      this.currentFilter = type
      this.currentPage = 1
      this.hasMore = true
      this.allTransactions = []
      this.loadTransactions()
    },

    // 加载交易记录
    async loadTransactions() {
      if (this.isLoading) return

      this.isLoading = true

      try {
        const data = await api.getTransactions(this.currentPage, PAGE_SIZE, this.currentFilter)

        if (data.success) {
          const newTransactions = data.data.transactions || []

          if (this.currentPage === 1) {
            this.allTransactions = newTransactions
          } else {
            this.allTransactions = [...this.allTransactions, ...newTransactions]
          }

          this.hasMore = newTransactions.length === PAGE_SIZE
        }
      } catch (error) {
        console.error('加载交易记录失败:', error)
      } finally {
        this.isLoading = false
      }
    },

    // 加载更多（滚动到底部触发）
    loadMoreTransactions() {
      if (!this.hasMore || this.isLoading) return
      this.currentPage++
      this.loadTransactions()
    },
  },
}
</script>

<style lang="scss" scoped>
.history-page {
  min-height: 100vh;
  background: #ffffff;
  padding-bottom: 180rpx;
}

.rounded-b {
  padding-bottom: 64rpx;
  border-radius: 0 0 32rpx 32rpx;
}

/* ============ 筛选 ============ */
.filter-row {
  padding: 32rpx 40rpx;
  display: flex;
  gap: 16rpx;
}

.chip {
  padding: 16rpx 32rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  white-space: nowrap;
  transition: all 0.2s ease;
}

.chip.active {
  background: #E63946;
  color: #ffffff;
}

.chip:not(.active) {
  background: #ffffff;
  color: #514345;
  border: 2rpx solid #efeded;
}

/* ============ 交易列表 ============ */
.list-wrap {
  padding: 0 40rpx 40rpx;
}

.month-group {
  margin-bottom: 32rpx;
}

.month-label {
  display: block;
  font-size: 28rpx;
  color: #8e8e8e;
  margin-bottom: 24rpx;
}

.list-card {
  display: flex;
  flex-direction: column;
  gap: 0;
  padding: 0 32rpx;
}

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

/* ============ 加载状态 ============ */
.loading {
  text-align: center;
  padding: 32rpx;
  color: #8e8e8e;
  font-size: 28rpx;
}
</style>
