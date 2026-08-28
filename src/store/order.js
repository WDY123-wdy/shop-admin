// 订单状态管理：订单列表、状态修改、批量操作、删除
import { defineStore } from 'pinia'
import { getStorage, setStorage } from '@/utils/storage'
import { initMockData, ORDER_STATUS } from '@/utils/mockData'
import { useLogStore } from './log'

export const useOrderStore = defineStore('order', {
  state: () => ({
    orders: []
  }),

  getters: {
    // 订单总数
    total: (state) => state.orders.length,
    // 总销售额（已完成 + 已发货）
    totalSales: (state) =>
      state.orders
        .filter((o) => o.status === ORDER_STATUS.COMPLETED || o.status === ORDER_STATUS.SHIPPED)
        .reduce((sum, o) => sum + o.payAmount, 0),
    // 待处理订单数（待付款）
    pendingCount: (state) => state.orders.filter((o) => o.status === ORDER_STATUS.PENDING).length,
    // 所有状态列表
    statusList: () => Object.values(ORDER_STATUS)
  },

  actions: {
    // 初始化
    init() {
      const { orders } = initMockData()
      this.orders = orders
    },

    // 持久化
    persist() {
      setStorage('orders', this.orders)
    },

    /**
     * 修改订单状态
     */
    updateStatus(id, status) {
      const order = this.orders.find((o) => o.id === id)
      if (!order) return
      const oldStatus = order.status
      order.status = status
      this.persist()

      const logStore = useLogStore()
      logStore.addLog('修改订单状态', `订单 ${id}：${oldStatus} → ${status}`)
    },

    /**
     * 批量发货（待付款 → 已发货）
     */
    batchShip(ids) {
      ids.forEach((id) => {
        const o = this.orders.find((item) => item.id === id)
        if (o) {
          o.status = ORDER_STATUS.SHIPPED
          o.logistics = {
            company: '顺丰速运',
            trackingNo: 'SF' + Math.floor(Math.random() * 9000000000 + 1000000000)
          }
        }
      })
      this.persist()

      const logStore = useLogStore()
      logStore.addLog('批量发货', `批量发货 ${ids.length} 单`)
    },

    /**
     * 批量取消订单
     */
    batchCancel(ids) {
      ids.forEach((id) => {
        const o = this.orders.find((item) => item.id === id)
        if (o) o.status = ORDER_STATUS.CANCELLED
      })
      this.persist()

      const logStore = useLogStore()
      logStore.addLog('批量取消', `批量取消订单 ${ids.length} 单`)
    },

    /**
     * 删除订单
     */
    deleteOrder(id) {
      const order = this.orders.find((o) => o.id === id)
      this.orders = this.orders.filter((o) => o.id !== id)
      this.persist()

      if (order) {
        const logStore = useLogStore()
        logStore.addLog('删除订单', `删除订单：${id}`)
      }
    },

    /**
     * 记录导出日志
     */
    logExport(count) {
      const logStore = useLogStore()
      logStore.addLog('导出Excel', `导出订单数据 ${count} 条`)
    }
  }
})
