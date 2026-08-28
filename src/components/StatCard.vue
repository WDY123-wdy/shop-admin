<template>
  <div class="stat-card" :style="{ background: bgGradient }">
    <div class="stat-icon" :style="{ background: iconBg }">
      <el-icon :size="28"><component :is="icon" /></el-icon>
    </div>
    <div class="stat-info">
      <div class="stat-value">{{ formattedValue }}</div>
      <div class="stat-label">{{ label }}</div>
      <div class="stat-trend" :class="trendUp ? 'up' : 'down'">
        <el-icon><CaretTop v-if="trendUp" /><CaretBottom v-else /></el-icon>
        {{ trendText }}
      </div>
    </div>
  </div>
</template>

<script setup>
// 统计卡片组件：图标 + 数值 + 环比说明
import { computed } from 'vue'

const props = defineProps({
  label: { type: String, required: true },
  value: { type: [Number, String], required: true },
  icon: { type: String, default: 'DataAnalysis' },
  color: { type: String, default: '#409eff' },
  trend: { type: Number, default: 0 }, // 环比百分比，正数上升
  prefix: { type: String, default: '' },
  suffix: { type: String, default: '' }
})

const trendUp = computed(() => props.trend >= 0)
const trendText = computed(() => `${Math.abs(props.trend)}% 较上月`)

const formattedValue = computed(() => {
  const num = typeof props.value === 'number' ? props.value.toLocaleString() : props.value
  return props.prefix + num + props.suffix
})

const bgGradient = computed(() => `linear-gradient(135deg, ${props.color}15 0%, ${props.color}05 100%)`)
const iconBg = computed(() => props.color)
</script>

<style lang="scss" scoped>
.stat-card {
  display: flex;
  align-items: center;
  gap: 20px;
  padding: 24px;
  border-radius: 8px;
  transition: transform 0.2s, box-shadow 0.2s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 16px rgba(0, 0, 0, 0.08);
  }
}

.stat-icon {
  width: 56px;
  height: 56px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
  min-width: 0;
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: #303133;
  line-height: 1.2;
}

.stat-label {
  font-size: 14px;
  color: #909399;
  margin-top: 4px;
}

.stat-trend {
  font-size: 12px;
  margin-top: 6px;
  display: flex;
  align-items: center;
  gap: 2px;

  &.up {
    color: #67c23a;
  }
  &.down {
    color: #f56c6c;
  }
}
</style>
