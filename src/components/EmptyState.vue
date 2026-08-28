<template>
  <!--
    通用空状态组件：统一列表无数据时的展示
    用法：<EmptyState description="暂无商品数据" />
  -->
  <div class="empty-state">
    <div class="empty-icon">
      <el-icon :size="64" color="#c0c4cc"><Box /></el-icon>
    </div>
    <div class="empty-text">{{ description }}</div>
    <div class="empty-action" v-if="$slots.default">
      <slot />
    </div>
  </div>
</template>

<script setup>
import { Box } from '@element-plus/icons-vue'

defineProps({
  description: {
    type: String,
    default: '暂无数据'
  }
})
</script>

<style scoped lang="scss">
.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 60px 20px;
}

.empty-icon {
  margin-bottom: 16px;
  opacity: 0.6;
}

.empty-text {
  font-size: 14px;
  color: var(--el-text-color-secondary, #909399);
  margin-bottom: 16px;
}

.empty-action {
  margin-top: 8px;
}
</style>
