<template>
  <view class="account-page">
    <!-- 顶部 -->
    <view class="header-gradient rounded-b">
      <text class="header-title">账户管理</text>
    </view>

    <view class="content">
      <!-- 账户列表 -->
      <view class="card list-card">
        <view v-for="account in accounts" :key="account.id" class="account-item" @click="editAccount(account.id)">
          <text class="account-icon">{{ account.icon }}</text>
          <text class="account-name">{{ account.name }}</text>
        </view>
        <view v-if="accounts.length === 0" class="empty-state">暂无账户，点击添加</view>
      </view>

      <!-- 添加账户按钮 -->
      <button class="btn-add" @click="showAddModal">+ 添加账户</button>
    </view>

    <!-- 添加/编辑账户弹窗 -->
    <view v-if="modalVisible" class="modal-mask">
      <view class="modal-card">
        <text class="modal-title">{{ editingId ? '编辑账户' : '添加账户' }}</text>

        <!-- 图标选择 -->
        <view class="modal-field">
          <text class="modal-label">选择图标</text>
          <view class="emoji-picker">
            <view
              v-for="emoji in defaultEmojis"
              :key="emoji"
              class="emoji-item"
              :class="{ selected: selectedEmoji === emoji }"
              @click="selectEmoji(emoji)"
            >
              <text>{{ emoji }}</text>
            </view>
          </view>
        </view>

        <!-- 账户名称 -->
        <view class="modal-field">
          <text class="modal-label">账户名称</text>
          <input
            class="input-field"
            v-model="accountName"
            type="text"
            placeholder="请输入账户名称"
            placeholder-style="color:#A0A0A0"
          />
        </view>

        <!-- 操作按钮 -->
        <view class="modal-btns">
          <button class="modal-btn-save" @click="saveAccount">保存</button>
          <button class="modal-btn-cancel" @click="closeModal">取消</button>
        </view>

        <!-- 删除（编辑模式） -->
        <button v-if="editingId" class="modal-btn-delete" @click="deleteAccount">删除此账户</button>
      </view>
    </view>

    <!-- 底部导航 -->
    <bottom-nav active="settings" />
  </view>
</template>

<script>
/**
 * 财务管家 - 账户管理
 * 与浏览器端 pages/account.html 功能一致
 */
import api from '@/common/api.js'
import { isLoggedIn } from '@/common/request.js'
import { showAlert, showConfirm } from '@/common/utils.js'
import BottomNav from '@/components/bottom-nav.vue'

const DEFAULT_EMOJIS = ['💰', '💵', '🪙', '🏦', '💳', '📱', '🧾', '🎁', '🍚', '🛒', '🚗', '🏠', '💼', '📈', '💡', '❤️']

export default {
  components: { BottomNav },
  data() {
    return {
      defaultEmojis: DEFAULT_EMOJIS,
      accounts: [],
      modalVisible: false,
      editingId: null,
      selectedEmoji: '💰',
      accountName: '',
    }
  },
  onLoad() {
    // 检查登录状态
    if (!isLoggedIn()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.loadAccounts()
  },
  methods: {
    // 加载账户
    async loadAccounts() {
      try {
        const data = await api.getAccounts()

        if (data.success) {
          this.accounts = data.data
        }
      } catch (error) {
        console.error('加载账户失败:', error)
      }
    },

    // 选择图标
    selectEmoji(emoji) {
      this.selectedEmoji = emoji
    },

    // 显示添加弹窗
    showAddModal() {
      this.editingId = null
      this.accountName = ''
      this.selectedEmoji = '💰'
      this.modalVisible = true
    },

    // 编辑账户
    editAccount(id) {
      const account = this.accounts.find((a) => a.id === id)
      if (account) {
        this.editingId = id
        this.accountName = account.name
        this.selectedEmoji = account.icon
        this.modalVisible = true
      }
    },

    // 关闭弹窗
    closeModal() {
      this.modalVisible = false
    },

    // 保存账户
    async saveAccount() {
      const name = this.accountName.trim()

      if (!name) {
        showAlert('请输入账户名称')
        return
      }

      const accountData = {
        name: name,
        icon: this.selectedEmoji,
      }

      try {
        let data
        if (this.editingId) {
          data = await api.updateAccount(this.editingId, accountData)
        } else {
          data = await api.addAccount(accountData)
        }

        if (data.success) {
          this.closeModal()
          this.loadAccounts()
        } else {
          showAlert(data.message || '保存失败')
        }
      } catch (error) {
        console.error('保存账户失败:', error)
        showAlert('保存失败，请重试')
      }
    },

    // 删除账户
    async deleteAccount() {
      if (!this.editingId) return

      const confirmed = await showConfirm('确定要删除这个账户吗？')
      if (!confirmed) return

      try {
        const data = await api.deleteAccount(this.editingId)

        if (data.success) {
          this.closeModal()
          this.loadAccounts()
        } else {
          showAlert(data.message || '删除失败')
        }
      } catch (error) {
        console.error('删除账户失败:', error)
        showAlert('删除失败，请重试')
      }
    },
  },
}
</script>

<style lang="scss" scoped>
.account-page {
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

/* ============ 账户列表 ============ */
.list-card {
  display: flex;
  flex-direction: column;
  gap: 24rpx;
  margin-bottom: 32rpx;
}

.account-item {
  display: flex;
  align-items: center;
  gap: 24rpx;
  padding: 24rpx;
  background: #FDECEC;
  border-radius: 24rpx;
}

.account-icon {
  font-size: 56rpx;
}

.account-name {
  flex: 1;
  font-size: 32rpx;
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
