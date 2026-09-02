<template>
  <view class="statistics-page">
    <!-- 顶部 -->
    <view class="header-gradient rounded-b">
      <text class="header-title">统计分析</text>
    </view>

    <view class="content">
      <!-- 年份选择 -->
      <view class="year-row">
        <picker mode="selector" :range="years" :value="yearIndex" @change="onYearChange">
          <view class="year-select">
            <text>{{ selectedYear }}年</text>
            <text class="year-arrow">▾</text>
          </view>
        </picker>
      </view>

      <!-- 年度概览 -->
      <view class="card overview-card">
        <view class="overview-item">
          <text class="overview-label">收入</text>
          <text class="overview-value overview-income">¥{{ formatNumber(yearIncome) }}</text>
        </view>
        <view class="overview-item">
          <text class="overview-label">支出</text>
          <text class="overview-value overview-expense">¥{{ formatNumber(yearExpense) }}</text>
        </view>
        <view class="overview-item">
          <text class="overview-label">结余</text>
          <text class="overview-value overview-balance">¥{{ formatNumber(yearBalance) }}</text>
        </view>
      </view>

      <!-- 支出分类饼图 -->
      <view class="card chart-card">
        <text class="chart-title">支出分类</text>
        <view class="chart-box">
          <canvas
            canvas-id="expenseChart"
            id="expenseChart"
            :width="expenseCanvasW"
            :height="expenseCanvasH"
            :style="{ width: '100%', height: '360rpx' }"
          ></canvas>
          <view v-if="categoryStats.length === 0" class="chart-empty">暂无数据</view>
        </view>
        <!-- 图例（底部） -->
        <view class="chart-legend">
          <view v-for="(cat, i) in categoryStats" :key="cat.id" class="legend-item">
            <view class="legend-dot" :style="{ background: chartColors[i % chartColors.length] }"></view>
            <text class="legend-text">{{ cat.name }}</text>
          </view>
        </view>
      </view>

      <!-- 趋势图 -->
      <view class="card chart-card">
        <text class="chart-title">收支趋势</text>
        <!-- 图例（顶部） -->
        <view class="trend-legend">
          <view class="legend-item">
            <view class="legend-dot" style="background: #7dd3c0"></view>
            <text class="legend-text">收入</text>
          </view>
          <view class="legend-item">
            <view class="legend-dot" style="background: #ffa09b"></view>
            <text class="legend-text">支出</text>
          </view>
        </view>
        <view class="chart-box">
          <canvas
            canvas-id="trendChart"
            id="trendChart"
            :width="trendCanvasW"
            :height="trendCanvasH"
            :style="{ width: '100%', height: '360rpx' }"
          ></canvas>
        </view>
      </view>
    </view>

    <!-- 底部导航 -->
    <bottom-nav active="statistics" />
  </view>
</template>

<script>
/**
 * 财务管家 - 统计分析
 * 与浏览器端 pages/statistics.html 功能一致（不含"导出Excel"，已按需求移除）
 * 图表使用 Canvas 手绘，兼容 iOS / Android / 微信小程序 / H5，无需第三方图表库
 */
import api from '@/common/api.js'
import { isLoggedIn } from '@/common/request.js'
import { formatNumber } from '@/common/utils.js'
import BottomNav from '@/components/bottom-nav.vue'

// 饼图配色（与浏览器端 Chart.js 配色一致）
const CHART_COLORS = ['#E63946', '#C1121F', '#1A1A1A', '#7DD3C0', '#FFA09B', '#FFD93D', '#6BCB77', '#FF6B6B']

// 16进制颜色转 rgba
function hexToRgba(hex, alpha) {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r},${g},${b},${alpha})`
}

// 取"漂亮"的刻度值（1/2/5 × 10^n）
function niceNumber(x) {
  if (x <= 0) return 1
  const exp = Math.floor(Math.log10(x))
  const f = x / Math.pow(10, exp)
  let nf = 10
  if (f <= 1) nf = 1
  else if (f <= 2) nf = 2
  else if (f <= 5) nf = 5
  return nf * Math.pow(10, exp)
}

export default {
  components: { BottomNav },
  data() {
    const now = new Date()
    const currentYear = now.getFullYear()
    return {
      years: [currentYear, currentYear - 1, currentYear - 2].map((y) => y + '年'),
      yearIndex: 0,
      selectedYear: currentYear,

      yearIncome: 0,
      yearExpense: 0,
      yearBalance: 0,
      categoryStats: [],
      monthlyData: [],

      chartColors: CHART_COLORS,

      // Canvas 状态
      canvasReady: false,
      dataReady: false,
      dpr: 1,
      expenseCanvasW: 300,
      expenseCanvasH: 150,
      trendCanvasW: 300,
      trendCanvasH: 150,
    }
  },
  onLoad() {
    // 检查登录状态
    if (!isLoggedIn()) {
      uni.reLaunch({ url: '/pages/login/login' })
      return
    }
    this.loadStatistics()
  },
  onReady() {
    this.initCanvas()
  },
  methods: {
    formatNumber,

    // 初始化画布尺寸（按设备像素比放大，保证清晰）
    initCanvas() {
      const query = uni.createSelectorQuery().in(this)
      query.select('#expenseChart').boundingClientRect()
      query.select('#trendChart').boundingClientRect()
      query.exec((res) => {
        if (!res || !res[0] || !res[1]) return
        const dpr = uni.getSystemInfoSync().pixelRatio || 1
        this.dpr = dpr
        this.expenseCanvasW = res[0].width * dpr
        this.expenseCanvasH = res[0].height * dpr
        this.trendCanvasW = res[1].width * dpr
        this.trendCanvasH = res[1].height * dpr
        this.canvasReady = true
        this.tryDrawCharts()
      })
    },

    // 年份切换
    onYearChange(e) {
      const index = Number(e.detail.value)
      this.yearIndex = index
      this.selectedYear = this.years[index].replace('年', '')
      this.loadStatistics()
    },

    // 加载统计数据
    async loadStatistics() {
      try {
        const data = await api.getStatistics(this.selectedYear)

        if (data.success) {
          const stats = data.data
          this.yearIncome = stats.yearIncome
          this.yearExpense = stats.yearExpense
          this.yearBalance = stats.yearBalance
          this.categoryStats = stats.categoryStats || []
          this.monthlyData = stats.monthlyData || []
          this.dataReady = true
          this.tryDrawCharts()
        }
      } catch (error) {
        console.error('加载统计数据失败:', error)
      }
    },

    // 画布和数据都就绪后再绘制
    tryDrawCharts() {
      if (this.canvasReady && this.dataReady) {
        this.drawExpenseChart()
        this.drawTrendChart()
      }
    },

    // 绘制支出分类环形图（doughnut）
    drawExpenseChart() {
      const ctx = uni.createCanvasContext('expenseChart', this)
      const w = this.expenseCanvasW / this.dpr
      const h = this.expenseCanvasH / this.dpr
      ctx.scale(this.dpr, this.dpr)
      ctx.clearRect(0, 0, w, h)

      const total = this.categoryStats.reduce((s, c) => s + Number(c.total), 0)
      if (total <= 0 || this.categoryStats.length === 0) {
        ctx.draw()
        return
      }

      const cx = w / 2
      const cy = h / 2
      const r = Math.min(w, h) / 2 - 10
      const ir = r * 0.5

      let start = -Math.PI / 2
      this.categoryStats.forEach((cat, i) => {
        const sweep = (Number(cat.total) / total) * 2 * Math.PI
        ctx.beginPath()
        ctx.arc(cx, cy, r, start, start + sweep)
        ctx.arc(cx, cy, ir, start + sweep, start, true)
        ctx.closePath()
        ctx.setFillStyle(CHART_COLORS[i % CHART_COLORS.length])
        ctx.fill()
        start += sweep
      })

      ctx.draw()
    },

    // 绘制收支趋势折线图（12个月，含面积填充，tension≈0.4）
    drawTrendChart() {
      const ctx = uni.createCanvasContext('trendChart', this)
      const w = this.trendCanvasW / this.dpr
      const h = this.trendCanvasH / this.dpr
      ctx.scale(this.dpr, this.dpr)
      ctx.clearRect(0, 0, w, h)

      const padL = 44
      const padR = 12
      const padT = 14
      const padB = 26
      const plotW = w - padL - padR
      const plotH = h - padT - padB
      const months = 12

      // 计算Y轴最大值
      let maxV = 0
      this.monthlyData.forEach((m) => {
        maxV = Math.max(maxV, Number(m.income), Number(m.expense))
      })
      const yMax = niceNumber(maxV * 1.2) * 4

      // 网格线与Y轴标签（5条线）
      ctx.setFontSize(10)
      ctx.setTextAlign('right')
      ctx.setTextBaseline('middle')
      for (let i = 0; i <= 4; i++) {
        const val = (yMax / 4) * i
        const y = padT + plotH - (val / yMax) * plotH
        ctx.setStrokeStyle('#E5E5E5')
        ctx.beginPath()
        ctx.moveTo(padL, y)
        ctx.lineTo(w - padR, y)
        ctx.stroke()
        ctx.setFillStyle('#8E8E8E')
        ctx.fillText(formatNumber(val), padL - 6, y)
      }

      // X轴标签（1月-12月）
      ctx.setTextAlign('center')
      ctx.setTextBaseline('top')
      for (let i = 0; i < months; i++) {
        const x = padL + (plotW * i) / (months - 1)
        ctx.setFillStyle('#8E8E8E')
        ctx.fillText(i + 1 + '月', x, padT + plotH + 8)
      }

      // 收入线（薄荷绿）
      this.drawTrendLine(ctx, 'income', '#7DD3C0', padL, padT, plotW, plotH, yMax, months)
      // 支出线（珊瑚红）
      this.drawTrendLine(ctx, 'expense', '#FFA09B', padL, padT, plotW, plotH, yMax, months)

      ctx.draw()
    },

    // 绘制单条趋势线（平滑曲线 + 面积填充）
    drawTrendLine(ctx, key, color, padL, padT, plotW, plotH, yMax, months) {
      const points = []
      for (let i = 0; i < months; i++) {
        const item = this.monthlyData.find((m) => parseInt(m.month) === i + 1)
        const val = item ? Number(item[key]) : 0
        points.push({
          x: padL + (plotW * i) / (months - 1),
          y: padT + plotH - (val / yMax) * plotH,
        })
      }

      // 平滑路径绘制函数
      const traceLine = (closeWithFill) => {
        ctx.beginPath()
        ctx.moveTo(points[0].x, points[0].y)
        for (let i = 0; i < points.length - 1; i++) {
          const p0 = points[i]
          const p1 = points[i + 1]
          const dx = p1.x - p0.x
          ctx.bezierCurveTo(p0.x + dx * 0.4, p0.y, p1.x - dx * 0.4, p1.y, p1.x, p1.y)
        }
        if (closeWithFill) {
          const baseY = padT + plotH
          ctx.lineTo(points[points.length - 1].x, baseY)
          ctx.lineTo(points[0].x, baseY)
          ctx.closePath()
        }
      }

      // 面积填充
      traceLine(true)
      ctx.setFillStyle(hexToRgba(color, 0.1))
      ctx.fill()

      // 折线描边
      traceLine(false)
      ctx.setStrokeStyle(color)
      ctx.setLineWidth(2)
      ctx.stroke()
    },
  },
}
</script>

<style lang="scss" scoped>
.statistics-page {
  min-height: 100vh;
  background: #ffffff;
  padding-bottom: 180rpx;
}

.rounded-b {
  padding-bottom: 80rpx;
  border-radius: 0 0 32rpx 32rpx;
}

.content {
  padding: 40rpx;
}

/* ============ 年份选择 ============ */
.year-row {
  margin-bottom: 32rpx;
}

.year-select {
  display: inline-flex;
  align-items: center;
  gap: 16rpx;
  padding: 16rpx 32rpx;
  background: #ffffff;
  border: 2rpx solid #e5e5e5;
  border-radius: 24rpx;
  font-size: 32rpx;
  color: #1b1c1c;
}

.year-arrow {
  font-size: 24rpx;
  color: #8e8e8e;
}

/* ============ 年度概览 ============ */
.overview-card {
  display: flex;
  justify-content: space-around;
  text-align: center;
  margin-bottom: 32rpx;
}

.overview-item {
  display: flex;
  flex-direction: column;
}

.overview-label {
  font-size: 24rpx;
  color: #8e8e8e;
}

.overview-value {
  font-size: 36rpx;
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
  color: #C1121F;
}

/* ============ 图表卡片 ============ */
.chart-card {
  margin-bottom: 32rpx;
}

.chart-title {
  display: block;
  font-size: 32rpx;
  font-weight: 600;
  color: #1b1c1c;
  margin-bottom: 32rpx;
}

.chart-box {
  position: relative;
  width: 100%;
  height: 360rpx;
}

.chart-empty {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #8e8e8e;
  font-size: 28rpx;
}

/* 图例（饼图在底部，趋势图在顶部） */
.chart-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 24rpx;
  margin-top: 24rpx;
  justify-content: center;
}

.trend-legend {
  display: flex;
  gap: 32rpx;
  margin-bottom: 24rpx;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8rpx;
}

.legend-dot {
  width: 16rpx;
  height: 16rpx;
  border-radius: 4rpx;
}

.legend-text {
  font-size: 24rpx;
  color: #514345;
}
</style>
