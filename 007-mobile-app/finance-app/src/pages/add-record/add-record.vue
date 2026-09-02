<template>
  <view class="add-record-page">
    <!-- 顶部 -->
    <view class="header-gradient rounded-b">
      <text class="header-title">记一笔</text>
    </view>

    <view class="content">
      <!-- 类型选择 -->
      <view class="type-row">
        <button
          class="type-btn type-btn-expense"
          :class="{ selected: currentType === 'expense' }"
          @click="switchType('expense')"
        >💸 支出</button>
        <button
          class="type-btn type-btn-income"
          :class="{ selected: currentType === 'income' }"
          @click="switchType('income')"
        >💰 收入</button>
      </view>

      <!-- 分类选择 -->
      <view class="field-block">
        <text class="block-title">选择分类</text>
        <view class="category-grid">
          <view
            v-for="cat in currentCategories"
            :key="cat.id"
            class="category-option"
            :class="{ selected: selectedCategoryId === cat.id }"
            @click="selectCategory(cat.id)"
          >
            <text class="category-icon">{{ cat.icon }}</text>
            <text class="category-name">{{ cat.name }}</text>
          </view>
          <view v-if="currentCategories.length === 0" class="empty-hint">暂无分类，请在设置中添加</view>
        </view>
      </view>

      <!-- 金额 -->
      <view class="field-block">
        <text class="block-title">金额</text>
        <view class="amount-wrap">
          <text class="amount-prefix">¥</text>
          <input
            class="amount-input"
            v-model="amount"
            type="digit"
            placeholder="0.00"
            placeholder-style="color:#A0A0A0"
          />
        </view>
      </view>

      <!-- 账户 -->
      <view class="field-block">
        <text class="block-title">账户</text>
        <view class="account-list">
          <view
            v-for="account in accounts"
            :key="account.id"
            class="account-chip"
            :class="{ selected: selectedAccountId === account.id }"
            @click="selectAccount(account.id)"
          >{{ account.icon }} {{ account.name }}</view>
          <view v-if="accounts.length === 0" class="empty-hint">暂无账户，请在设置中添加</view>
        </view>
      </view>

      <!-- 备注 -->
      <view class="field-block">
        <text class="block-title">备注（可选）</text>
        <input
          class="input-field"
          v-model="remark"
          type="text"
          placeholder="添加备注..."
          placeholder-style="color:#A0A0A0"
        />
      </view>

      <!-- 保存按钮 -->
      <button class="btn-primary save-btn" :class="{ 'btn-disabled': saving }" :disabled="saving" @click="saveTransaction">
        <template v-if="saving">
          <view class="loading-spinner"></view>保存中...
        </template>
        <template v-else>保存</template>
      </button>
    </view>

    <!-- 底部导航 -->
    <bottom-nav />
  </view>
</template>

<script>
/**
 * 财务管家 - 记一笔
 * 与浏览器端 pages/add_record.html 功能一致
 */
import api from '@/common/api.js'
import { isLoggedIn } from '@/common/request.js'
import { showAlert } from '@/common/utils.js'
import BottomNav from '@/components/bottom-nav.vue'

export default {
  components: { BottomNav },
  data() {
    return {
      currentType: 'expense',
      expenseCategories: [],
      incomeCategories: [],
      accounts: [],
      selectedCategoryId: null,
      selectedAccountId: null,
      amount: '',
      remark: '',
      saving: false,
    }
  },
  computed: {
    // 当前类型对应的分类列表
    currentCategories() {
      return this.currentType === 'expense' ? this.expenseCategories : this.incomeCategories
    },
  },
  onLoad() {
    // 检查登录状态
    if (!isLoggedIn()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.loadCategories()
    this.loadAccounts()
  },
  methods: {
    // 切换收支类型
    switchType(type) {
      this.currentType = type
      this.selectedCategoryId = null
      // 自动选择第一个分类
      this.autoSelectCategory()
    },

    // 加载分类（支出+收入）
    async loadCategories() {
      try {
        const [expenseRes, incomeRes] = await Promise.all([
          api.getCategories('expense'),
          api.getCategories('income'),
        ])

        if (expenseRes.success && incomeRes.success) {
          this.expenseCategories = expenseRes.data
          this.incomeCategories = incomeRes.data
          this.autoSelectCategory()
        }
      } catch (error) {
        console.error('加载分类失败:', error)
      }
    },

    // 自动选择第一个分类
    autoSelectCategory() {
      const categories = this.currentCategories
      if (!this.selectedCategoryId && categories.length > 0) {
        this.selectedCategoryId = categories[0].id
      }
    },

    // 选择分类
    selectCategory(id) {
      this.selectedCategoryId = id
    },

    // 加载账户
    async loadAccounts() {
      try {
        const data = await api.getAccounts()

        if (data.success) {
          this.accounts = data.data
          // 自动选择第一个账户
          if (!this.selectedAccountId && this.accounts.length > 0) {
            this.selectedAccountId = this.accounts[0].id
          }
        }
      } catch (error) {
        console.error('加载账户失败:', error)
      }
    },

    // 选择账户
    selectAccount(id) {
      this.selectedAccountId = id
    },

    // 保存交易
    async saveTransaction() {
      if (this.saving) return

      const amount = parseFloat(this.amount)

      if (!amount || amount <= 0) {
        showAlert('请输入有效金额')
        return
      }

      if (!this.selectedCategoryId) {
        showAlert('请选择分类')
        return
      }

      if (!this.selectedAccountId) {
        showAlert('请选择账户')
        return
      }

      this.saving = true

      const transactionData = {
        type: this.currentType,
        category_id: this.selectedCategoryId,
        account_id: this.selectedAccountId,
        amount: amount,
        remark: this.remark.trim(),
        date: new Date().toISOString(),
      }

      try {
        const data = await api.addTransaction(transactionData)

        if (data.success) {
          // 跳转到首页
          uni.reLaunch({ url: '/pages/dashboard/dashboard' })
        } else {
          this.saving = false
          showAlert(data.message || '保存失败')
        }
      } catch (error) {
        console.error('保存交易失败:', error)
        this.saving = false
        showAlert('保存失败，请重试')
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.add-record-page {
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

/* ============ 类型选择 ============ */
.type-row {
  display: flex;
  gap: 24rpx;
  margin-bottom: 40rpx;
}

.type-btn {
  flex: 1;
  padding: 28rpx;
  border-radius: 24rpx;
  font-weight: 500;
  font-size: 30rpx;
  line-height: 1.4;
  border: none;
  margin: 0;
  transition: all 0.2s ease;
}

.type-btn::after {
  border: none;
}

.type-btn-expense {
  background: rgba(255, 160, 155, 0.2);
  color: #ffa09b;
}

.type-btn-expense.selected {
  background: #ffa09b;
  color: #ffffff;
}

.type-btn-income {
  background: rgba(125, 211, 192, 0.2);
  color: #7dd3c0;
}

.type-btn-income.selected {
  background: #7dd3c0;
  color: #ffffff;
}

/* ============ 字段块 ============ */
.field-block {
  margin-bottom: 40rpx;
}

.block-title {
  display: block;
  font-size: 28rpx;
  font-weight: 500;
  color: #514345;
  margin-bottom: 24rpx;
}

/* ============ 分类网格（5列） ============ */
.category-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
}

.category-option {
  width: calc((100% - 64rpx) / 5);
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8rpx;
  padding: 24rpx 16rpx;
  background: #FDECEC;
  border-radius: 24rpx;
  transition: all 0.2s ease;
}

.category-option.selected {
  background: #E63946;
  color: #ffffff;
}

.category-icon {
  font-size: 44rpx;
}

.category-name {
  font-size: 22rpx;
}

.empty-hint {
  width: 100%;
  text-align: center;
  padding: 40rpx 0;
  color: #8e8e8e;
  font-size: 28rpx;
}

/* ============ 金额输入 ============ */
.amount-wrap {
  position: relative;
}

.amount-prefix {
  position: absolute;
  left: 32rpx;
  top: 50%;
  transform: translateY(-50%);
  font-size: 48rpx;
  color: #8e8e8e;
  z-index: 1;
}

.amount-input {
  width: 100%;
  box-sizing: border-box;
  padding: 28rpx 32rpx 28rpx 80rpx;
  background: #ffffff;
  border: 4rpx solid #e5e5e5;
  border-radius: 24rpx;
  font-size: 48rpx;
  font-weight: 700;
  /* 覆盖 uni-input 默认 height:1.4em + overflow:hidden */
  height: auto;
  min-height: 100rpx;
  overflow: visible;
  line-height: 1.2;
}

/* ============ 账户选择 ============ */
.account-list {
  display: flex;
  gap: 16rpx;
  flex-wrap: wrap;
}

.account-chip {
  padding: 16rpx 32rpx;
  background: #FDECEC;
  border-radius: 20rpx;
  font-size: 28rpx;
  transition: all 0.2s ease;
}

.account-chip.selected {
  background: #E63946;
  color: #ffffff;
}

/* ============ 保存按钮 ============ */
.save-btn {
  margin-top: 8rpx;
}
</style>
