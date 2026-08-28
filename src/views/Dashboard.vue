<template>
  <div class="dashboard-page">
    <!-- 欢迎横幅 -->
    <div class="welcome-banner">
      <div class="banner-content">
        <div class="banner-text">
          <h2 class="welcome-title">{{ greeting }}，{{ userStore.username }} 👋</h2>
          <p class="welcome-desc">欢迎回到商家管理后台，今天是 {{ todayStr }}，祝您工作顺利！</p>
        </div>
        <div class="banner-stats">
          <div class="mini-stat">
            <span class="mini-label">今日订单</span>
            <span class="mini-value">{{ todayOrders }}</span>
          </div>
          <div class="mini-stat">
            <span class="mini-label">今日销售额</span>
            <span class="mini-value">¥{{ todaySales }}</span>
          </div>
        </div>
      </div>
      <div class="banner-decoration">
        <el-icon :size="120" class="banner-icon"><TrendCharts /></el-icon>
      </div>
    </div>

    <!-- 顶部统计卡片 -->
    <el-row :gutter="20" class="stat-row">
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card" :style="{ '--card-color': '#409eff' }">
          <div class="stat-icon-wrap">
            <el-icon :size="26"><List /></el-icon>
          </div>
          <div class="stat-body">
            <div class="stat-label">总订单数</div>
            <div class="stat-value">{{ orderStore.total }}</div>
            <div class="stat-trend up">
              <el-icon><CaretTop /></el-icon> 12.5% <span>较上月</span>
            </div>
          </div>
          <div class="stat-bg-icon"><el-icon :size="80"><List /></el-icon></div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card" :style="{ '--card-color': '#67c23a' }">
          <div class="stat-icon-wrap">
            <el-icon :size="26"><Money /></el-icon>
          </div>
          <div class="stat-body">
            <div class="stat-label">总销售额</div>
            <div class="stat-value">¥{{ totalSales }}</div>
            <div class="stat-trend up">
              <el-icon><CaretTop /></el-icon> 8.3% <span>较上月</span>
            </div>
          </div>
          <div class="stat-bg-icon"><el-icon :size="80"><Money /></el-icon></div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card" :style="{ '--card-color': '#e6a23c' }">
          <div class="stat-icon-wrap">
            <el-icon :size="26"><Goods /></el-icon>
          </div>
          <div class="stat-body">
            <div class="stat-label">商品总数</div>
            <div class="stat-value">{{ productStore.total }}</div>
            <div class="stat-trend up">
              <el-icon><CaretTop /></el-icon> 5.2% <span>较上月</span>
            </div>
          </div>
          <div class="stat-bg-icon"><el-icon :size="80"><Goods /></el-icon></div>
        </div>
      </el-col>
      <el-col :xs="24" :sm="12" :lg="6">
        <div class="stat-card" :style="{ '--card-color': '#f56c6c' }">
          <div class="stat-icon-wrap">
            <el-icon :size="26"><Warning /></el-icon>
          </div>
          <div class="stat-body">
            <div class="stat-label">待处理订单</div>
            <div class="stat-value">{{ orderStore.pendingCount }}</div>
            <div class="stat-trend down">
              <el-icon><CaretBottom /></el-icon> 3.1% <span>较上月</span>
            </div>
          </div>
          <div class="stat-bg-icon"><el-icon :size="80"><Warning /></el-icon></div>
        </div>
      </el-col>
    </el-row>

    <!-- 图表区域 -->
    <el-row :gutter="20" class="chart-row">
      <el-col :xs="24" :lg="12">
        <div class="chart-card">
          <div class="chart-header">
            <div class="chart-title-wrap">
              <span class="chart-dot" style="background: #409eff"></span>
              <span class="chart-title">月度订单量统计</span>
            </div>
            <el-tag size="small" type="info">近12个月</el-tag>
          </div>
          <div class="chart-body">
            <BaseChart :option="barOption" height="300px" />
          </div>
        </div>
      </el-col>
      <el-col :xs="24" :lg="12">
        <div class="chart-card">
          <div class="chart-header">
            <div class="chart-title-wrap">
              <span class="chart-dot" style="background: #67c23a"></span>
              <span class="chart-title">月度销售额趋势</span>
            </div>
            <el-tag size="small" type="success">近12个月</el-tag>
          </div>
          <div class="chart-body">
            <BaseChart :option="lineOption" height="300px" />
          </div>
        </div>
      </el-col>
    </el-row>

    <el-row :gutter="20" class="chart-row">
      <el-col :span="24">
        <div class="chart-card">
          <div class="chart-header">
            <div class="chart-title-wrap">
              <span class="chart-dot" style="background: #9c27b0"></span>
              <span class="chart-title">商品分类销量占比</span>
            </div>
            <div class="chart-actions">
              <el-tag size="small" type="warning">共 {{ categoryCount }} 个分类</el-tag>
            </div>
          </div>
          <div class="chart-body">
            <BaseChart :option="pieOption" height="360px" />
          </div>
        </div>
      </el-col>
    </el-row>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useProductStore } from '@/store/product'
import { useOrderStore } from '@/store/order'
import { useUserStore } from '@/store/user'
import BaseChart from '@/components/BaseChart.vue'

const productStore = useProductStore()
const orderStore = useOrderStore()
const userStore = useUserStore()

// 问候语
const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 6) return '凌晨好'
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const todayStr = computed(() => {
  const d = new Date()
  const week = ['日', '一', '二', '三', '四', '五', '六']
  return `${d.getFullYear()}年${d.getMonth() + 1}月${d.getDate()}日 星期${week[d.getDay()]}`
})

// 今日数据（模拟）
const todayOrders = computed(() => Math.floor(orderStore.total * 0.08) + 3)
const todaySales = computed(() => Math.round(orderStore.totalSales * 0.06))

const totalSales = computed(() => Math.round(orderStore.totalSales).toLocaleString())

const months = ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月']

// 柱状图
const barOption = computed(() => ({
  tooltip: { trigger: 'axis', axisPointer: { type: 'shadow' }, backgroundColor: 'rgba(255,255,255,0.95)', borderColor: '#e4e7ed', textStyle: { color: '#303133' } },
  grid: { left: '3%', right: '4%', bottom: '3%', top: '10%', containLabel: true },
  xAxis: {
    type: 'category',
    data: months,
    axisLine: { lineStyle: { color: '#e4e7ed' } },
    axisTick: { show: false },
    axisLabel: { color: '#909399', fontSize: 12 }
  },
  yAxis: {
    type: 'value',
    axisLine: { show: false },
    axisTick: { show: false },
    splitLine: { lineStyle: { color: '#f0f2f5', type: 'dashed' } },
    axisLabel: { color: '#909399', fontSize: 12 }
  },
  series: [{
    name: '订单量',
    type: 'bar',
    barWidth: '45%',
    data: [120, 132, 101, 134, 90, 230, 210, 182, 191, 234, 290, 330],
    itemStyle: {
      color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#409eff' }, { offset: 1, color: '#79bbff' }] },
      borderRadius: [6, 6, 0, 0]
    },
    emphasis: { itemStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: '#337ecc' }, { offset: 1, color: '#409eff' }] } } },
    animationDuration: 1200,
    animationEasing: 'cubicOut'
  }]
}))

// 折线图
const lineOption = computed(() => ({
  tooltip: { trigger: 'axis', backgroundColor: 'rgba(255,255,255,0.95)', borderColor: '#e4e7ed', textStyle: { color: '#303133' } },
  grid: { left: '3%', right: '4%', bottom: '3%', top: '12%', containLabel: true },
  xAxis: {
    type: 'category',
    boundaryGap: false,
    data: months,
    axisLine: { lineStyle: { color: '#e4e7ed' } },
    axisTick: { show: false },
    axisLabel: { color: '#909399', fontSize: 12 }
  },
  yAxis: {
    type: 'value',
    axisLine: { show: false },
    axisTick: { show: false },
    splitLine: { lineStyle: { color: '#f0f2f5', type: 'dashed' } },
    axisLabel: { color: '#909399', fontSize: 12, formatter: '¥{value}' }
  },
  series: [{
    name: '销售额',
    type: 'line',
    smooth: true,
    symbol: 'circle',
    symbolSize: 8,
    data: [8200, 9320, 9010, 9340, 12900, 13300, 13200, 14500, 15200, 16800, 17300, 18200],
    lineStyle: { width: 3, color: '#67c23a' },
    itemStyle: { color: '#67c23a', borderColor: '#fff', borderWidth: 2 },
    areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: 'rgba(103,194,58,0.25)' }, { offset: 1, color: 'rgba(103,194,58,0.01)' }] } },
    animationDuration: 1500,
    animationEasing: 'cubicOut'
  }]
}))

// 饼图
const categoryCount = computed(() => {
  const categorySales = {}
  orderStore.orders.forEach((order) => {
    order.items.forEach((item) => { categorySales[item.category] = true })
  })
  return Object.keys(categorySales).length
})

const pieOption = computed(() => {
  const categorySales = {}
  orderStore.orders.forEach((order) => {
    order.items.forEach((item) => {
      categorySales[item.category] = (categorySales[item.category] || 0) + item.quantity
    })
  })
  const data = Object.entries(categorySales).map(([name, value]) => ({ name, value }))

  return {
    tooltip: { trigger: 'item', formatter: '{b}: {c} 件 ({d}%)', backgroundColor: 'rgba(255,255,255,0.95)', borderColor: '#e4e7ed', textStyle: { color: '#303133' } },
    legend: { orient: 'vertical', right: '5%', top: 'center', textStyle: { color: '#606266', fontSize: 13 }, itemWidth: 12, itemHeight: 12, itemGap: 14 },
    color: ['#409eff', '#67c23a', '#e6a23c', '#f56c6c', '#909399', '#9c27b0', '#00bcd4', '#ff9800'],
    series: [{
      name: '分类销量',
      type: 'pie',
      radius: ['45%', '72%'],
      center: ['35%', '50%'],
      avoidLabelOverlap: true,
      itemStyle: { borderRadius: 8, borderColor: '#fff', borderWidth: 3 },
      label: { show: true, formatter: '{b}\n{d}%', color: '#606266', fontSize: 12, lineHeight: 18 },
      labelLine: { show: true, length: 12, length2: 10 },
      emphasis: { scale: true, scaleSize: 8, label: { fontSize: 14, fontWeight: 'bold' } },
      data,
      animationType: 'scale',
      animationEasing: 'elasticOut',
      animationDuration: 1200
    }]
  }
})
</script>

<style lang="scss" scoped>
.dashboard-page {
  padding: 20px;
}

// 欢迎横幅
.welcome-banner {
  position: relative;
  background: linear-gradient(135deg, #1e3a5f 0%, #2d5a87 50%, #1e3a5f 100%);
  border-radius: 14px;
  padding: 28px 32px;
  margin-bottom: 20px;
  overflow: hidden;
  color: #fff;
}

.banner-content {
  display: flex;
  align-items: center;
  justify-content: space-between;
  position: relative;
  z-index: 1;
}

.welcome-title {
  font-size: 22px;
  font-weight: 700;
  margin-bottom: 6px;
}

.welcome-desc {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.65);
}

.banner-stats {
  display: flex;
  gap: 32px;
}

.mini-stat {
  display: flex;
  flex-direction: column;
  align-items: flex-end;

  .mini-label {
    font-size: 12px;
    color: rgba(255, 255, 255, 0.5);
    margin-bottom: 4px;
  }

  .mini-value {
    font-size: 24px;
    font-weight: 700;
  }
}

.banner-decoration {
  position: absolute;
  right: 200px;
  top: 50%;
  transform: translateY(-50%);
  opacity: 0.08;
  pointer-events: none;
}

.banner-icon {
  color: #fff;
}

// 统计卡片
.stat-row {
  margin-bottom: 20px;
}

.stat-card {
  position: relative;
  background: #fff;
  border-radius: 14px;
  padding: 22px 24px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  overflow: hidden;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  border: 1px solid #f0f2f5;

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 12px 32px rgba(0, 0, 0, 0.1);
  }
}

.stat-icon-wrap {
  width: 52px;
  height: 52px;
  border-radius: 14px;
  background: var(--card-color);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
  box-shadow: 0 4px 12px color-mix(in srgb, var(--card-color) 40%, transparent);
}

.stat-body {
  flex: 1;
  min-width: 0;
  z-index: 1;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-bottom: 6px;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
  margin-bottom: 6px;
}

.stat-trend {
  font-size: 12px;
  display: flex;
  align-items: center;
  gap: 2px;

  &.up { color: #67c23a; }
  &.down { color: #f56c6c; }

  span {
    color: #c0c4cc;
    margin-left: 2px;
  }
}

.stat-bg-icon {
  position: absolute;
  right: -10px;
  bottom: -20px;
  color: var(--card-color);
  opacity: 0.06;
  pointer-events: none;
}

// 图表卡片
.chart-row {
  margin-bottom: 20px;
}

.chart-card {
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  border: 1px solid #f0f2f5;
  overflow: hidden;
  height: 100%;
}

.chart-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 18px 24px;
  border-bottom: 1px solid #f5f7fa;
}

.chart-title-wrap {
  display: flex;
  align-items: center;
  gap: 10px;
}

.chart-dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  box-shadow: 0 0 8px currentColor;
}

.chart-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
}

.chart-body {
  padding: 16px 20px 20px;
}
</style>
