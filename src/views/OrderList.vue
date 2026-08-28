<template>
  <div class="page-container">
    <div class="page-card">
      <!-- 页面标题 -->
      <div class="page-header">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><List /></el-icon>
            订单管理
          </h2>
          <span class="page-count">共 {{ filteredData.length }} 笔订单</span>
        </div>
        <!-- 状态快捷筛选 -->
        <div class="status-tabs">
          <span
            v-for="tab in statusTabs"
            :key="tab.value"
            :class="['status-tab', { active: activeTab === tab.value }]"
            @click="handleTabClick(tab.value)"
          >
            {{ tab.label }}
            <span class="tab-count">{{ tab.count }}</span>
          </span>
        </div>
      </div>

      <!-- 筛选与操作区 -->
      <div class="toolbar">
        <div class="toolbar-filters">
          <el-input
            v-model="searchForm.orderId"
            placeholder="搜索订单号"
            clearable
            style="width: 180px"
            :prefix-icon="Search"
            @keyup.enter="handleSearch"
          />
          <el-select v-model="searchForm.status" placeholder="订单状态" clearable style="width: 130px">
            <el-option v-for="s in orderStore.statusList" :key="s" :label="s" :value="s" />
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
        <div class="toolbar-actions">
          <el-button
            v-if="userStore.hasPermission('order:batch')"
            type="primary"
            :icon="Van"
            :disabled="!selectedIds.length"
            @click="handleBatchShip"
          >
            批量发货
          </el-button>
          <el-button
            v-if="userStore.hasPermission('order:batch')"
            type="warning"
            :icon="Close"
            :disabled="!selectedIds.length"
            @click="handleBatchCancel"
          >
            批量取消
          </el-button>
          <el-button
            v-if="userStore.hasPermission('order:export')"
            type="success"
            :icon="Download"
            @click="handleExport"
          >
            导出Excel
          </el-button>
        </div>
      </div>

      <!-- 选中提示条 -->
      <div v-if="selectedIds.length" class="selection-bar">
        <span>已选择 <b>{{ selectedIds.length }}</b> 笔订单</span>
        <el-button link type="primary" @click="clearSelection">取消选择</el-button>
      </div>

      <!-- 订单表格 -->
      <div class="table-wrapper">
        <el-table
          ref="tableRef"
          :data="pagedData"
          stripe
          border
          v-loading="loading"
          @selection-change="handleSelectionChange"
          style="width: 100%"
        >
          <el-table-column type="selection" width="50" align="center" />
          <el-table-column prop="id" label="订单号" width="130" />
          <el-table-column prop="userNickname" label="用户昵称" width="100" />
          <el-table-column prop="phone" label="联系电话" width="120" />
          <el-table-column label="商品明细" min-width="160" show-overflow-tooltip>
            <template #default="{ row }">
              <span class="goods-text">{{ row.items.map((i) => `${i.name}x${i.quantity}`).join('，') }}</span>
            </template>
          </el-table-column>
          <el-table-column label="订单金额" width="100" align="right">
            <template #default="{ row }">
              <span class="amount-text">¥{{ row.payAmount.toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="下单时间" width="160" />
          <el-table-column label="订单状态" width="90" align="center">
            <template #default="{ row }">
              <el-tag :type="statusType(row.status)" size="small" effect="light">{{ row.status }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="220" fixed="right" align="center">
            <template #default="{ row }">
              <el-button type="primary" link size="small" @click="openDetail(row)">查看详情</el-button>
              <el-dropdown
                v-if="userStore.hasPermission('order:status')"
                trigger="click"
                @command="(cmd) => handleStatusChange(row, cmd)"
              >
                <el-button type="warning" link size="small">
                  修改状态<el-icon class="el-icon--right"><ArrowDown /></el-icon>
                </el-button>
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item v-for="s in orderStore.statusList" :key="s" :command="s" :disabled="row.status === s">
                      {{ s }}
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
              <el-button
                v-if="userStore.hasPermission('order:delete')"
                type="danger"
                link
                size="small"
                @click="handleDelete(row)"
              >删除</el-button>
            </template>
          </el-table-column>

          <template #empty>
            <el-empty description="暂无订单数据" :image-size="80" />
          </template>
        </el-table>
      </div>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[10, 20, 50]"
          :total="filteredData.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </div>

    <!-- 订单详情抽屉 -->
    <OrderDetailDrawer v-model:visible="detailVisible" :order-data="currentOrder" />
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, RefreshLeft, Download, Van, Close, ArrowDown, List } from '@element-plus/icons-vue'
import { useOrderStore } from '@/store/order'
import { useUserStore } from '@/store/user'
import { exportOrdersToExcel } from '@/utils/exportExcel'
import OrderDetailDrawer from '@/components/OrderDetailDrawer.vue'

const orderStore = useOrderStore()
const userStore = useUserStore()

const loading = ref(false)
const tableRef = ref(null)
const selectedIds = ref([])
const activeTab = ref('all')

const searchForm = reactive({ orderId: '', status: '', dateRange: [] })
const appliedSearch = reactive({ orderId: '', status: '', dateRange: [] })
const pagination = reactive({ page: 1, pageSize: 10 })

// 状态快捷标签
const statusTabs = computed(() => [
  { label: '全部', value: 'all', count: orderStore.total },
  { label: '待付款', value: '待付款', count: orderStore.orders.filter((o) => o.status === '待付款').length },
  { label: '已发货', value: '已发货', count: orderStore.orders.filter((o) => o.status === '已发货').length },
  { label: '已完成', value: '已完成', count: orderStore.orders.filter((o) => o.status === '已完成').length },
  { label: '已取消', value: '已取消', count: orderStore.orders.filter((o) => o.status === '已取消').length }
])

function handleTabClick(value) {
  activeTab.value = value
  if (value === 'all') {
    searchForm.status = ''
  } else {
    searchForm.status = value
  }
  handleSearch()
}

function statusType(status) {
  const map = { '待付款': 'warning', '已发货': '', '已完成': 'success', '已取消': 'info' }
  return map[status] || 'info'
}

const filteredData = computed(() => {
  return orderStore.orders.filter((o) => {
    if (appliedSearch.orderId && !o.id.includes(appliedSearch.orderId)) return false
    if (appliedSearch.status && o.status !== appliedSearch.status) return false
    if (appliedSearch.dateRange && appliedSearch.dateRange.length === 2) {
      const orderDate = o.createdAt.slice(0, 10)
      if (orderDate < appliedSearch.dateRange[0] || orderDate > appliedSearch.dateRange[1]) return false
    }
    return true
  })
})

const pagedData = computed(() => {
  const start = (pagination.page - 1) * pagination.pageSize
  return filteredData.value.slice(start, start + pagination.pageSize)
})

function handleSearch() {
  Object.assign(appliedSearch, searchForm)
  pagination.page = 1
}

function handleReset() {
  searchForm.orderId = ''
  searchForm.status = ''
  searchForm.dateRange = []
  activeTab.value = 'all'
  Object.assign(appliedSearch, searchForm)
  pagination.page = 1
}

function handleSelectionChange(selection) {
  selectedIds.value = selection.map((item) => item.id)
}

function clearSelection() {
  tableRef.value?.clearSelection()
}

const detailVisible = ref(false)
const currentOrder = ref(null)
function openDetail(row) {
  currentOrder.value = row
  detailVisible.value = true
}

function handleStatusChange(row, newStatus) {
  ElMessageBox.confirm(`确定将订单 ${row.id} 的状态修改为「${newStatus}」吗？`, '提示', {
    type: 'warning',
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  })
    .then(() => {
      orderStore.updateStatus(row.id, newStatus)
      ElMessage.success('订单状态修改成功')
    })
    .catch(() => {})
}

function handleDelete(row) {
  ElMessageBox.confirm(`确定要删除订单 ${row.id} 吗？删除后不可恢复！`, '警告', {
    type: 'error',
    confirmButtonText: '确定删除',
    cancelButtonText: '取消',
    confirmButtonClass: 'el-button--danger'
  })
    .then(() => {
      orderStore.deleteOrder(row.id)
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

function handleBatchShip() {
  ElMessageBox.confirm(`确定要批量发货选中的 ${selectedIds.value.length} 个订单吗？`, '提示', {
    type: 'warning'
  })
    .then(() => {
      orderStore.batchShip([...selectedIds.value])
      ElMessage.success('批量发货成功')
      tableRef.value?.clearSelection()
    })
    .catch(() => {})
}

function handleBatchCancel() {
  ElMessageBox.confirm(`确定要批量取消选中的 ${selectedIds.value.length} 个订单吗？`, '提示', {
    type: 'warning'
  })
    .then(() => {
      orderStore.batchCancel([...selectedIds.value])
      ElMessage.success('批量取消成功')
      tableRef.value?.clearSelection()
    })
    .catch(() => {})
}

function handleExport() {
  const exportData = selectedIds.value.length
    ? orderStore.orders.filter((o) => selectedIds.value.includes(o.id))
    : filteredData.value

  if (!exportData.length) {
    ElMessage.warning('没有可导出的订单数据')
    return
  }

  ElMessageBox.confirm(
    `即将导出 ${exportData.length} 条订单数据为 Excel 文件，是否继续？`,
    '导出确认',
    { type: 'info', confirmButtonText: '导出', cancelButtonText: '取消' }
  )
    .then(() => {
      const result = exportOrdersToExcel(exportData)
      if (result.success) {
        orderStore.logExport(result.count)
        ElMessage.success(`成功导出 ${result.count} 条订单数据`)
      } else {
        ElMessage.error(result.message)
      }
    })
    .catch(() => {})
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
  padding: 20px 24px 16px;
  border-bottom: 1px solid #f5f7fa;
  flex-wrap: wrap;
  gap: 12px;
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

// 状态快捷标签
.status-tabs {
  display: flex;
  gap: 4px;
  background: #f5f7fa;
  padding: 4px;
  border-radius: 10px;
}

.status-tab {
  padding: 6px 14px;
  font-size: 13px;
  color: #606266;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s;
  display: flex;
  align-items: center;
  gap: 6px;

  &:hover {
    color: #409eff;
  }

  &.active {
    background: #fff;
    color: #409eff;
    font-weight: 600;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.06);
  }

  .tab-count {
    font-size: 11px;
    background: #e4e7ed;
    color: #909399;
    padding: 1px 6px;
    border-radius: 10px;
    min-width: 18px;
    text-align: center;
  }

  &.active .tab-count {
    background: #ecf5ff;
    color: #409eff;
  }
}

.toolbar {
  padding: 16px 24px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  border-bottom: 1px solid #f5f7fa;
}

.toolbar-filters {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
}

.toolbar-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.selection-bar {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 24px;
  background: #ecf5ff;
  font-size: 13px;
  color: #409eff;
  border-bottom: 1px solid #d9ecff;

  b {
    color: #409eff;
    font-weight: 700;
  }
}

.table-wrapper {
  padding: 0 24px;
}

.goods-text {
  color: #606266;
  font-size: 13px;
}

.amount-text {
  color: #f56c6c;
  font-weight: 700;
}

.pagination-wrapper {
  padding: 16px 24px 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
