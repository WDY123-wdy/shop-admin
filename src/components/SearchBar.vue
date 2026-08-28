<template>
  <!--
    通用搜索栏组件：企业级中后台标配，统一搜索筛选区域的样式和布局
    用法：
    <SearchBar @search="handleSearch" @reset="handleReset">
      <template #filters>
        <el-input v-model="keyword" placeholder="商品名称" />
        <el-select v-model="category">...</el-select>
      </template>
      <template #actions>
        <el-button type="primary">新增</el-button>
      </template>
    </SearchBar>
  -->
  <div class="search-bar">
    <div class="search-filters">
      <slot name="filters" />
      <el-button type="primary" :icon="Search" @click="$emit('search')">查询</el-button>
      <el-button :icon="RefreshLeft" @click="$emit('reset')">重置</el-button>
    </div>
    <div class="search-actions" v-if="$slots.actions">
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
import { Search, RefreshLeft } from '@element-plus/icons-vue'

defineEmits(['search', 'reset'])
</script>

<style scoped lang="scss">
.search-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 16px;
  padding: 16px 20px;
  background: var(--el-bg-color, #fff);
  border-radius: 8px;
  border: 1px solid var(--el-border-color-lighter, #ebeef5);
}

.search-filters {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 12px;
}

.search-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}
</style>
