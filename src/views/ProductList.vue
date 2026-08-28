<template>
  <div class="page-container">
    <div class="page-card">
      <!-- 页面标题 -->
      <div class="page-header">
        <div class="header-left">
          <h2 class="page-title">
            <el-icon class="title-icon"><Goods /></el-icon>
            商品管理
          </h2>
          <span class="page-count">共 {{ filteredData.length }} 件商品</span>
        </div>
      </div>

      <!-- 筛选与操作区 -->
      <div class="toolbar">
        <div class="toolbar-filters">
          <el-input
            v-model="searchForm.name"
            placeholder="搜索商品名称"
            clearable
            style="width: 200px"
            :prefix-icon="Search"
            @keyup.enter="handleSearch"
          />
          <el-select v-model="searchForm.category" placeholder="商品分类" clearable style="width: 150px">
            <el-option v-for="cat in productStore.categoryList" :key="cat" :label="cat" :value="cat" />
          </el-select>
          <el-select v-model="searchForm.status" placeholder="上下架状态" clearable style="width: 130px">
            <el-option label="上架" value="上架" />
            <el-option label="下架" value="下架" />
          </el-select>
          <el-button type="primary" :icon="Search" @click="handleSearch">查询</el-button>
          <el-button :icon="RefreshLeft" @click="handleReset">重置</el-button>
        </div>
        <div class="toolbar-actions">
          <el-button v-if="userStore.hasPermission('product:add')" type="primary" :icon="Plus" @click="openAdd">
            新增商品
          </el-button>
          <el-button
            v-if="userStore.hasPermission('product:batch')"
            type="success"
            :icon="Top"
            :disabled="!selectedIds.length"
            @click="handleBatchStatus('上架')"
          >
            批量上架
          </el-button>
          <el-button
            v-if="userStore.hasPermission('product:batch')"
            type="warning"
            :icon="Bottom"
            :disabled="!selectedIds.length"
            @click="handleBatchStatus('下架')"
          >
            批量下架
          </el-button>
          <el-button
            v-if="userStore.hasPermission('product:batch')"
            type="danger"
            :icon="Delete"
            :disabled="!selectedIds.length"
            @click="handleBatchDelete"
          >
            批量删除
          </el-button>
        </div>
      </div>

      <!-- 选中提示条 -->
      <div v-if="selectedIds.length" class="selection-bar">
        <span>已选择 <b>{{ selectedIds.length }}</b> 项</span>
        <el-button link type="primary" @click="clearSelection">取消选择</el-button>
      </div>

      <!-- 商品表格 -->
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
          <el-table-column prop="id" label="商品ID" width="90" />
          <el-table-column label="商品图片" width="90" align="center">
            <template #default="{ row }">
              <el-image :src="row.image" class="product-thumb" fit="cover" :preview-src-list="[row.image]" preview-teleported />
            </template>
          </el-table-column>
          <el-table-column prop="name" label="商品名称" min-width="150" show-overflow-tooltip />
          <el-table-column prop="category" label="分类" width="100">
            <template #default="{ row }">
              <el-tag size="small" effect="plain">{{ row.category }}</el-tag>
            </template>
          </el-table-column>
          <el-table-column label="单价" width="90" align="right">
            <template #default="{ row }">
              <span class="price-text">¥{{ row.price.toFixed(2) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="库存" width="70" align="center">
            <template #default="{ row }">
              <span :class="['stock-text', row.stock === 0 ? 'out' : row.stock < 20 ? 'low' : '']">
                {{ row.stock }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="80" align="center">
            <template #default="{ row }">
              <el-tag :type="row.status === '上架' ? 'success' : 'info'" size="small" effect="light">
                {{ row.status }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createdAt" label="创建时间" width="160" />
          <el-table-column label="操作" width="240" fixed="right" align="center">
            <template #default="{ row }">
              <el-button
                v-if="userStore.hasPermission('product:edit')"
                type="primary"
                link
                size="small"
                @click="openEdit(row)"
              >编辑</el-button>
              <el-button
                v-if="userStore.hasPermission('product:edit')"
                :type="row.status === '上架' ? 'warning' : 'success'"
                link
                size="small"
                @click="handleToggleStatus(row)"
              >{{ row.status === '上架' ? '下架' : '上架' }}</el-button>
              <el-button type="info" link size="small" @click="open3DPreview(row)">3D预览</el-button>
              <el-button
                v-if="userStore.hasPermission('product:delete')"
                type="danger"
                link
                size="small"
                @click="handleDelete(row)"
              >删除</el-button>
            </template>
          </el-table-column>

          <template #empty>
            <el-empty description="暂无商品数据" :image-size="80" />
          </template>
        </el-table>
      </div>

      <!-- 分页 -->
      <div class="pagination-wrapper">
        <el-pagination
          v-model:current-page="pagination.page"
          v-model:page-size="pagination.pageSize"
          :page-sizes="[8, 16, 24]"
          :total="filteredData.length"
          layout="total, sizes, prev, pager, next, jumper"
          background
        />
      </div>
    </div>

    <!-- 新增/编辑弹窗 -->
    <ProductFormDialog
      v-model:visible="formVisible"
      :edit-data="editData"
      @success="handleFormSuccess"
    />

    <!-- 3D 预览 -->
    <Product3DPreview
      v-model:visible="previewVisible"
      :product-name="previewProduct?.name"
      :model-url="previewModel?.url"
      :model-name="previewModel?.name"
    />
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Search, RefreshLeft, Plus, Delete, Top, Bottom, Goods } from '@element-plus/icons-vue'
import { useProductStore } from '@/store/product'
import { useUserStore } from '@/store/user'
import { getModelByIndex } from '@/utils/models'
import ProductFormDialog from '@/components/ProductFormDialog.vue'
import Product3DPreview from '@/components/Product3DPreview.vue'

const productStore = useProductStore()
const userStore = useUserStore()

const loading = ref(false)
const tableRef = ref(null)
const selectedIds = ref([])

const searchForm = reactive({ name: '', category: '', status: '' })
const appliedSearch = reactive({ name: '', category: '', status: '' })
const pagination = reactive({ page: 1, pageSize: 8 })

const filteredData = computed(() => {
  return productStore.products.filter((p) => {
    if (appliedSearch.name && !p.name.includes(appliedSearch.name)) return false
    if (appliedSearch.category && p.category !== appliedSearch.category) return false
    if (appliedSearch.status && p.status !== appliedSearch.status) return false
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
  searchForm.name = ''
  searchForm.category = ''
  searchForm.status = ''
  Object.assign(appliedSearch, searchForm)
  pagination.page = 1
}

function handleSelectionChange(selection) {
  selectedIds.value = selection.map((item) => item.id)
}

function clearSelection() {
  tableRef.value?.clearSelection()
}

const formVisible = ref(false)
const editData = ref(null)

function openAdd() {
  editData.value = null
  formVisible.value = true
}

function openEdit(row) {
  editData.value = { ...row }
  formVisible.value = true
}

function handleFormSuccess(data) {
  if (editData.value) {
    productStore.updateProduct(editData.value.id, data)
  } else {
    productStore.addProduct(data)
  }
}

function handleToggleStatus(row) {
  const action = row.status === '上架' ? '下架' : '上架'
  ElMessageBox.confirm(`确定要${action}商品「${row.name}」吗？`, '提示', {
    type: 'warning',
    confirmButtonText: '确定',
    cancelButtonText: '取消'
  })
    .then(() => {
      productStore.toggleStatus(row.id)
      ElMessage.success(`${action}成功`)
    })
    .catch(() => {})
}

function handleDelete(row) {
  ElMessageBox.confirm(`确定要删除商品「${row.name}」吗？删除后不可恢复！`, '警告', {
    type: 'error',
    confirmButtonText: '确定删除',
    cancelButtonText: '取消',
    confirmButtonClass: 'el-button--danger'
  })
    .then(() => {
      productStore.deleteProduct(row.id)
      ElMessage.success('删除成功')
    })
    .catch(() => {})
}

function handleBatchStatus(status) {
  ElMessageBox.confirm(`确定要批量${status}选中的 ${selectedIds.value.length} 件商品吗？`, '提示', {
    type: 'warning'
  })
    .then(() => {
      productStore.batchUpdateStatus([...selectedIds.value], status)
      ElMessage.success(`批量${status}成功`)
      tableRef.value?.clearSelection()
    })
    .catch(() => {})
}

function handleBatchDelete() {
  ElMessageBox.confirm(
    `确定要批量删除选中的 ${selectedIds.value.length} 件商品吗？此操作不可恢复！`,
    '警告',
    { type: 'error', confirmButtonText: '确定删除', confirmButtonClass: 'el-button--danger' }
  )
    .then(() => {
      productStore.batchDelete([...selectedIds.value])
      ElMessage.success('批量删除成功')
      tableRef.value?.clearSelection()
    })
    .catch(() => {})
}

const previewVisible = ref(false)
const previewProduct = ref(null)
const previewModel = ref(null)
function open3DPreview(row) {
  previewProduct.value = row
  previewModel.value = getModelByIndex(row.modelIndex ?? 0)
  previewVisible.value = true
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

.product-thumb {
  width: 52px;
  height: 52px;
  border-radius: 10px;
  border: 1px solid #ebeef5;
  box-shadow: 0 2px 6px rgba(0,0,0,0.08);
}

.price-text {
  color: #f56c6c;
  font-weight: 600;
}

.stock-text {
  font-weight: 500;

  &.out {
    color: #f56c6c;
  }
  &.low {
    color: #e6a23c;
  }
}

.pagination-wrapper {
  padding: 16px 24px 20px;
  display: flex;
  justify-content: flex-end;
}
</style>
