<script>
/**
 * 财务管家 - 应用入口
 */
export default {
  onLaunch() {
    // 应用启动（无需额外初始化）
  },
  onShow() {},
  onHide() {},
}
</script>

<style lang="scss">
/* ============ 全局样式 ============ */
page {
  background-color: #ffffff;
  color: #1b1c1c;
  font-family: 'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, 'PingFang SC',
    'Hiragino Sans GB', 'Helvetica Neue', 'Microsoft YaHei', sans-serif;
  font-size: 28rpx;
}

/* ============ 通用卡片 ============ */
.card {
  background: #ffffff;
  border-radius: 32rpx;
  padding: 32rpx;
  box-shadow: 0 8rpx 24rpx rgba(230, 57, 70, 0.15);
}

/* ============ 顶部渐变区域 ============ */
.header-gradient {
  background: linear-gradient(135deg, #E63946 0%, #C1121F 50%, #1A1A1A 100%);
  position: relative;
  overflow: hidden;
  padding-left: 40rpx;
  padding-right: 40rpx;
  /* 状态栏适配：H5 下 --status-bar-height 为 0，与浏览器端效果一致 */
  padding-top: calc(var(--status-bar-height) + 48rpx);
}

.header-title {
  color: #ffffff;
  font-size: 40rpx;
  font-weight: 600;
  display: flex;
  align-items: center;
}

/* ============ 表单 ============ */
/* 注意：H5 端 input 编译为 uni-input 自定义元素，默认 height:1.4em + overflow:hidden，
   必须显式放开高度限制，否则 padding 会把内部原生 input 挤压到不可见、无法输入 */
.input-field {
  width: 100%;
  box-sizing: border-box;
  height: auto;
  min-height: 0;
  overflow: visible;
  line-height: 1.4;
  padding: 24rpx 32rpx;
  background: #f5f3f3;
  border-radius: 24rpx;
  border: 2rpx solid #e5e5e5;
  font-size: 32rpx;
  transition: all 0.2s ease;
}

/* 焦点在内部原生 input 上，宿主需用 :focus-within 才能响应 */
.input-field:focus-within {
  border-color: #E63946;
}

.input-field.input-error {
  border-color: #ffa09b;
}

.field-label {
  display: block;
  font-size: 28rpx;
  color: #514345;
  margin-bottom: 12rpx;
}

.error-message {
  color: #ffa09b;
  font-size: 24rpx;
  margin-top: 8rpx;
}

.success-message {
  color: #7dd3c0;
  font-size: 28rpx;
  text-align: center;
  margin-top: 24rpx;
}

/* ============ 主按钮（樱花粉渐变） ============ */
.btn-primary {
  width: 100%;
  box-sizing: border-box;
  padding: 28rpx;
  background: linear-gradient(135deg, #E63946 0%, #C1121F 100%);
  color: #ffffff;
  font-weight: 600;
  font-size: 32rpx;
  line-height: 1.4;
  border-radius: 24rpx;
  border: none;
  transition: all 0.2s ease;
  margin: 0;
}

.btn-primary::after {
  border: none;
}

.btn-primary.btn-disabled {
  opacity: 0.6;
}

/* ============ 加载中旋转动画 ============ */
.loading-spinner {
  display: inline-block;
  width: 32rpx;
  height: 32rpx;
  border: 4rpx solid #ffffff;
  border-radius: 50%;
  border-top-color: transparent;
  animation: spin 0.8s linear infinite;
  margin-right: 16rpx;
  vertical-align: middle;
}

.loading-spinner-pink {
  display: inline-block;
  width: 40rpx;
  height: 40rpx;
  border: 4rpx solid #E63946;
  border-radius: 50%;
  border-top-color: transparent;
  animation: spin 0.8s linear infinite;
  margin-right: 16rpx;
  vertical-align: middle;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* ============ 空状态 ============ */
.empty-state {
  text-align: center;
  padding: 80rpx 40rpx;
  color: #8e8e8e;
  font-size: 28rpx;
}
</style>
