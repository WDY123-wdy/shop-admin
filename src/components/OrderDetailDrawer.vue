<template>
  <!-- 订单详情抽屉
       使用方式：v-model:visible 控制显隐，:order-data 传入订单对象
       支持浏览器原生打印（小票格式） -->
  <el-drawer
    v-model="visible"
    title="订单详情"
    direction="rtl"
    size="560px"
    :before-close="handleClose"
  >
    <div v-if="order" class="order-detail print-area">
      <!-- 订单基本信息 -->
      <div class="detail-section">
        <div class="section-title">订单信息</div>
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="订单号">{{ order.id }}</el-descriptions-item>
          <el-descriptions-item label="下单时间">{{ order.createdAt }}</el-descriptions-item>
          <el-descriptions-item label="订单状态">
            <el-tag :type="statusType(order.status)" size="small">{{ order.status }}</el-tag>
          </el-descriptions-item>
          <el-descriptions-item v-if="order.logistics" label="物流信息">
            {{ order.logistics.company }} - {{ order.logistics.trackingNo }}
          </el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 收货信息 -->
      <div class="detail-section">
        <div class="section-title">收货信息</div>
        <el-descriptions :column="1" border size="small">
          <el-descriptions-item label="收货人">{{ order.receiver }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ order.phone }}</el-descriptions-item>
          <el-descriptions-item label="收货地址">{{ order.address }}</el-descriptions-item>
        </el-descriptions>
      </div>

      <!-- 商品明细 -->
      <div class="detail-section">
        <div class="section-title">商品明细</div>
        <el-table :data="order.items" border size="small" style="width: 100%">
          <el-table-column prop="name" label="商品名称" min-width="120" show-overflow-tooltip />
          <el-table-column prop="category" label="分类" width="90" />
          <el-table-column label="单价" width="80" align="right">
            <template #default="{ row }">¥{{ row.price.toFixed(2) }}</template>
          </el-table-column>
          <el-table-column prop="quantity" label="数量" width="60" align="center" />
          <el-table-column label="小计" width="90" align="right">
            <template #default="{ row }">¥{{ row.subtotal.toFixed(2) }}</template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 金额明细 -->
      <div class="detail-section">
        <div class="section-title">金额明细</div>
        <div class="amount-row">
          <span>商品总额</span>
          <span>¥{{ order.totalAmount.toFixed(2) }}</span>
        </div>
        <div class="amount-row total">
          <span>实付金额</span>
          <span class="amount-total">¥{{ order.payAmount.toFixed(2) }}</span>
        </div>
      </div>
    </div>

    <template #footer>
      <div class="drawer-footer no-print">
        <el-button @click="visible = false">关闭</el-button>
        <el-button type="primary" :icon="Printer" @click="handlePrint">打印订单</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup>
import { ref, watch } from 'vue'
import { Printer } from '@element-plus/icons-vue'

const props = defineProps({
  visible: { type: Boolean, default: false },
  orderData: { type: Object, default: null }
})
const emit = defineEmits(['update:visible'])

const visible = ref(props.visible)
const order = ref(null)

watch(() => props.visible, (val) => {
  visible.value = val
  if (val && props.orderData) {
    order.value = { ...props.orderData }
  }
})
watch(visible, (val) => { emit('update:visible', val) })

function statusType(status) {
  const map = { '待付款': 'warning', '已发货': 'primary', '已完成': 'success', '已取消': 'info' }
  return map[status] || 'info'
}

function handleClose(done) {
  done()
}

// 打印订单：调用浏览器原生打印 API
function handlePrint() {
  window.print()
}
</script>

<style lang="scss" scoped>
.order-detail {
  padding: 0 4px;
}

.detail-section {
  margin-bottom: 24px;
}

.section-title {
  font-size: 15px;
  font-weight: 600;
  color: #303133;
  margin-bottom: 12px;
  padding-left: 8px;
  border-left: 3px solid #409eff;
}

.amount-row {
  display: flex;
  justify-content: space-between;
  padding: 8px 12px;
  font-size: 14px;
  color: #606266;

  &.total {
    margin-top: 8px;
    padding-top: 12px;
    border-top: 1px dashed #dcdfe6;
    font-weight: 600;
    color: #303133;
  }
}

.amount-total {
  color: #f56c6c;
  font-size: 18px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}
</style>
