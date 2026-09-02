<template>
  <view class="category-page">
    <!-- 顶部 -->
    <view class="header-gradient rounded-b">
      <text class="header-title">分类管理</text>
    </view>

    <view class="content">
      <!-- 标签切换 -->
      <view class="tab-row">
        <button
          class="tab-button"
          :class="{ active: currentTab === 'expense' }"
          @click="switchTab('expense')"
        >支出</button>
        <button
          class="tab-button"
          :class="{ active: currentTab === 'income' }"
          @click="switchTab('income')"
        >收入</button>
      </view>

      <!-- 分类列表 -->
      <view class="card list-card">
        <view
          v-for="category in currentCategories"
          :key="category.id"
          class="category-item"
          @click="editCategory(category.id)"
        >
          <text class="category-icon">{{ category.icon }}</text>
          <text class="category-name">{{ category.name }}</text>
        </view>
        <view v-if="currentCategories.length === 0" class="empty-state">暂无分类，点击添加</view>
      </view>

      <!-- 添加分类按钮 -->
      <button class="btn-add" @click="showAddModal">+ 添加分类</button>
    </view>

    <!-- 添加/编辑分类弹窗 -->
    <view v-if="modalVisible" class="modal-mask">
      <view class="modal-card">
        <text class="modal-title">{{ editingId ? '编辑分类' : '添加分类' }}</text>

        <!-- 图标选择 -->
        <view class="modal-field">
          <text class="modal-label">选择图标</text>
          <view class="emoji-picker">
            <view
              v-for="emoji in currentEmojis"
              :key="emoji"
              class="emoji-item"
              :class="{ selected: selectedEmoji === emoji }"
              @click="selectEmoji(emoji)"
            >
              <text>{{ emoji }}</text>
            </view>
          </view>
        </view>

        <!-- 分类名称 -->
        <view class="modal-field">
          <text class="modal-label">分类名称</text>
          <input
            class="input-field"
            v-model="categoryName"
            type="text"
            placeholder="请输入分类名称"
            placeholder-style="color:#A0A0A0"
          />
        </view>

        <!-- 操作按钮 -->
        <view class="modal-btns">
          <button class="modal-btn-save" @click="saveCategory">保存</button>
          <button class="modal-btn-cancel" @click="closeModal">取消</button>
        </view>

        <!-- 删除（编辑模式） -->
        <button v-if="editingId" class="modal-btn-delete" @click="deleteCategory">删除此分类</button>
      </view>
    </view>

    <!-- 底部导航 -->
    <bottom-nav active="settings" />
  </view>
</template>

<script>
/**
 * 财务管家 - 分类管理
 * 与浏览器端 pages/category.html 功能一致
 */
import api from '@/common/api.js'
import { isLoggedIn } from '@/common/request.js'
import { showAlert, showConfirm } from '@/common/utils.js'
import BottomNav from '@/components/bottom-nav.vue'

// 图标候选（与浏览器端一致）
const EXPENSE_EMOJIS = ['🚗', '🍚', '🛒', '🎮', '👗', '💄', '🏠', '📱', '💊', '🎁', '📚', '☕', '✈️', '🎾', '💇', '🛠']
const INCOME_EMOJIS = ['💰', '💵', '💼', '📈', '🎁', '💳', '🪙', '🏦', '📝', '🎯', '🧾', '💎', '🤝', '📊', '👥', '🏠']

export default {
  components: { BottomNav },
  data() {
    return {
      expenseEmojis: EXPENSE_EMOJIS,
      incomeEmojis: INCOME_EMOJIS,
      expenseCategories: [],
      incomeCategories: [],
      currentTab: 'expense',
      modalVisible: false,
      editingId: null,
      selectedEmoji: '🚗',
      categoryName: '',
    }
  },
  computed: {
    // 当前标签对应的分类列表
    currentCategories() {
      return this.currentTab === 'expense' ? this.expenseCategories : this.incomeCategories
    },
    // 当前标签对应的 emoji 候选
    currentEmojis() {
      return this.currentTab === 'expense' ? this.expenseEmojis : this.incomeEmojis
    },
  },
  onLoad() {
    // 检查登录状态
    if (!isLoggedIn()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.loadCategories()
  },
  methods: {
    // 切换支出/收入标签
    switchTab(tab) {
      if (this.currentTab === tab) return
      this.currentTab = tab
      this.selectedEmoji = tab === 'expense' ? '🚗' : '💰'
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
        }
      } catch (error) {
        console.error('加载分类失败:', error)
      }
    },

    // 选择图标
    selectEmoji(emoji) {
      this.selectedEmoji = emoji
    },

    // 显示添加弹窗
    showAddModal() {
      this.editingId = null
      this.categoryName = ''
      this.selectedEmoji = this.currentTab === 'expense' ? '🚗' : '💰'
      this.modalVisible = true
    },

    // 编辑分类
    editCategory(id) {
      const category = this.currentCategories.find((c) => c.id === id)
      if (category) {
        this.editingId = id
        this.categoryName = category.name
        this.selectedEmoji = category.icon
        this.modalVisible = true
      }
    },

    // 关闭弹窗
    closeModal() {
      this.modalVisible = false
    },

    // 保存分类
    async saveCategory() {
      const name = this.categoryName.trim()

      if (!name) {
        showAlert('请输入分类名称')
        return
      }

      const categoryData = {
        name: name,
        icon: this.selectedEmoji,
        type: this.currentTab,
      }

      try {
        let data
        if (this.editingId) {
          data = await api.updateCategory(this.editingId, categoryData)
        } else {
          data = await api.addCategory(categoryData)
        }

        if (data.success) {
          this.closeModal()
          this.loadCategories()
        } else {
          showAlert(data.message || '保存失败')
        }
      } catch (error) {
        console.error('保存分类失败:', error)
        showAlert('保存失败，请重试')
      }
    },

    // 删除分类
    async deleteCategory() {
      if (!this.editingId) return

      const confirmed = await showConfirm('确定要删除这个分类吗？')
      if (!confirmed) return

      try {
        const data = await api.deleteCategory(this.editingId)

        if (data.success) {
          this.closeModal()
          this.loadCategories()
        } else {
          showAlert(data.message || '删除失败')
        }
      } catch (error) {
        console.error('删除分类失败:', error)
        showAlert('删除失败，请重试')
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.category-page {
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

/* ============ 标签切换 ============ */
.tab-row {
  display: flex;
  gap: 24rpx;
  margin-bottom: 32rpx;
}

.tab-button {
  padding: 20rpx 40rpx;
  border-radius: 40rpx;
  font-size: 28rpx;
  font-weight: 500;
  line-height: 1.4;
  border: none;
  margin: 0;
  transition: all 0.2s ease;
}

.tab-button::after {
  border: none;
}

.tab-button.active {
  background: #E63946;
  color: #ffffff;
}

.tab-button:not(.active) {
  background: #ffffff;
  color: #514345;
  border: 2rpx solid #e5e5e5;
}

/* ============ 分类列表 ============ */
.list-card {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  margin-bottom: 32rpx;
}

.category-item {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 24rpx;
  background: #FDECEC;
  border-radius: 24rpx;
}

.category-icon {
  font-size: 48rpx;
}

.category-name {
  flex: 1;
  font-size: 30rpx;
  font-weight: 500;
  color: #1b1c1c;
}

/* ============ 添加按钮 ============ */
.btn-add {
  width: 100%;
  box-sizing: border-box;
  padding: 28rpx;
  background: #ffffff;
  border: 4rpx dashed #E63946;
  border-radius: 24rpx;
  color: #C1121F;
  font-weight: 500;
  font-size: 30rpx;
  line-height: 1.4;
  margin: 0;
}

.btn-add::after {
  border: none;
}

/* ============ 弹窗 ============ */
.modal-mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 200;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40rpx;
}

.modal-card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 40rpx;
  width: 100%;
  max-width: 720rpx;
  box-sizing: border-box;
}

.modal-title {
  display: block;
  font-size: 36rpx;
  font-weight: 600;
  margin-bottom: 32rpx;
}

.modal-field {
  margin-bottom: 32rpx;
}

.modal-label {
  display: block;
  font-size: 28rpx;
  color: #514345;
  margin-bottom: 12rpx;
}

/* emoji 选择器（8列） */
.emoji-picker {
  display: flex;
  flex-wrap: wrap;
  gap: 16rpx;
  padding: 24rpx;
  background: #ffffff;
  border-radius: 24rpx;
}

.emoji-item {
  width: calc((100% - 112rpx) / 8);
  font-size: 48rpx;
  text-align: center;
  padding: 16rpx 0;
  border-radius: 16rpx;
}

.emoji-item.selected {
  background: #FDECEC;
}

/* 弹窗按钮 */
.modal-btns {
  display: flex;
  gap: 24rpx;
  margin-bottom: 24rpx;
}

.modal-btn-save {
  flex: 1;
  padding: 28rpx;
  background: linear-gradient(135deg, #E63946 0%, #C1121F 100%);
  color: #ffffff;
  font-weight: 600;
  font-size: 30rpx;
  line-height: 1.4;
  border-radius: 24rpx;
  border: none;
  margin: 0;
}

.modal-btn-save::after {
  border: none;
}

.modal-btn-cancel {
  flex: 1;
  padding: 28rpx;
  background: #f5f3f3;
  color: #514345;
  font-weight: 500;
  font-size: 30rpx;
  line-height: 1.4;
  border-radius: 24rpx;
  border: none;
  margin: 0;
}

.modal-btn-cancel::after {
  border: none;
}

.modal-btn-delete {
  width: 100%;
  padding: 24rpx;
  background: #FDECEC;
  color: #ffa09b;
  font-weight: 500;
  font-size: 28rpx;
  line-height: 1.4;
  border-radius: 24rpx;
  border: none;
  margin: 0;
}

.modal-btn-delete::after {
  border: none;
}
</style>
