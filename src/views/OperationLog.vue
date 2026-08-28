<template>
  <div class="page-container">
    <div class="page-card">
      <!-- 页面标题 -->
      <div class="page-header">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Document /></el-icon>
            操作日志
          </h2>
          <span class="page-count">共 {{ filteredData.length }} 条记录</span>
        </div>
      </div>

      <!-- 筛选区 -->
      <div class="toolbar">
        <div class="toolbar-filters">
          <el-input
            v-model="searchForm.operator"
            placeholder="搜索操作人"
            clearable
            style="width: 180px"
            :prefix-icon="User"
            @keyup.enter="handleSearch"
          />
          <el-select v-model="searchForm.type" placeholder="操作类型" clearable style="width: 150px">
            <el-option v-for="t in logTypes" :key="t" :label="t" :value="t" />
          </el-select>
          <el-date-picker
            v-model="searchForm.dateRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
            style="width: 250px"
          />
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="RefreshLeft" @click="handleReset">重置</el-button>
        </div>
      </div>

      <!-- 日志表格 -->
      <div class="table-wrapper">
        <el-table :data="pagedData" stripe border style="width: 100%" class="log-table">
          <el-table-column label="序号" width="70" align="center" type="index" :index="indexMethod" />
          <el-table-column label="操作人" width="140">
            <template #default="{ row }">
              <div class="operator-cell">
                <el-avatar :size="28" class="operator-avatar">{{ row.operator.charAt(0).toUpperCase() }}</el-avatar>
                <span class="operator-name">{{ row.operator }}</span>
              </div>
            </template>
          </el-table-column>
          <el-table-column label="操作类型" width="140">
            <template #default="{ row }">
              <el-tag :type="typeTagColor(row.type)" size="small" effect="light">{{ row.type }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="detail" label="操作详情" min-width="300" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="detail-text">{{ row.detail }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="time" label="操作时间" width="180">
            <template #default="{ row }">
              <span class="time-text">
                <el-icon><Clock /></el-icon>
                {{ row.time }}
              </span>
            </template>
          </el-table-column>

          <template #empty>
            <el-empty description="暂无操作日志，进行操作后会自动记录" :image-size="80" />
          </template>
        </el-table>
      </div>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[20, 50, 100]"
          :total="filteredData.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { Search, RefreshLeft, User, Document, Clock } from '@element-plus/icons-vue'
import { useLogStore } from '@/store/log'

const logStore = useLogStore()

const searchForm = reactive({ operator: '', type: '', dateRange: [] })
const appliedSearch = reactive({ operator: '', type: '', dateRange: [] })
const pagination = reactive({ page: 1, pageSize: 20 })

const logTypes = computed(() => [...new Set(logStore.logs.map((l) => l.type))])

function typeTagColor(type) {
  const map = {
    '用户登录': 'success',
    '用户退出': 'info',
    '新增商品': 'success',
    '编辑商品': '',
    '删除商品': 'danger',
    '商品状态变更': 'warning',
    '批量操作': 'warning',
    '批量删除': 'danger',
    '修改订单状态': 'warning',
    '批量发货': 'success',
    '批量取消': 'info',
    '删除订单': 'danger',
    '导出Excel': 'info'
  }
  return map[type] || 'info'
}

const filteredData = computed(() => {
  return logStore.logs.filter((log) => {
    if (appliedSearch.operator && !log.operator.includes(appliedSearch.operator)) return false
    if (appliedSearch.type && log.type !== appliedSearch.type) return false
    if (appliedSearch.dateRange && appliedSearch.dateRange.length === 2) {
      const logDate = log.time.slice(0, 10)
      if (logDate < appliedSearch.dateRange[0] || logDate > appliedSearch.dateRange[1]) return false
    }
    return true
  })
})

const pagedData = computed(() => {
  const start = (pagination.page - 1) * pagination.pageSize
  return filteredData.value.slice(start, start + pagination.pageSize)
})

function indexMethod(index) {
  return (pagination.page - 1) * pagination.pageSize + index + 1
}

function handleSearch() {
  Object.assign(appliedSearch, searchForm)
  pagination.page = 1
}

function handleReset() {
  searchForm.operator = ''
  searchForm.type = ''
  searchForm.dateRange = []
  Object.assign(appliedSearch, searchForm)
  pagination.page = 1
}
</script>

<style lang="scss" scoped>
.page-container {
  padding: 20px;
}

.page-card {
  background: #fff;
  border-radius: 14px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.04);
  border: 1px solid #f0f2f5;
  overflow: hidden;
}

.page-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
  border-bottom: 1px solid #f5f7fa;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 14px;
}

.page-title {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 18px;
  font-weight: 700;
  color: #303133;
  margin: 0;
}

.title-icon {
  color: #409eff;
  font-size: 22px;
}

.page-count {
  font-size: 13px;
  color: #909399;
  background: #f5f7fa;
  padding: 4px 12px;
  border-radius: 20px;
}

.toolbar {
  padding: 16px 24px;
  border-bottom: 1px solid #f5f7fa;
}

.toolbar-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.table-wrapper {
  padding: 0 24px;
}

.operator-cell {
  display: flex;
  align-items: center;
  gap: 10px;
}

.operator-avatar {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
  flex-shrink: 0;
}

.operator-name {
  font-size: 14px;
  color: #303133;
  font-weight: 500;
}

.detail-text {
  color: #606266;
  font-size: 13px;
}

.time-text {
  display: flex;
  align-items: center;
  gap: 6px;
  color: #909399;
  font-size: 13px;

  .el-icon {
    font-size: 14px;
  }
}

.pagination-wrapper {
  padding: 16px 24px 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
