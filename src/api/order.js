// 订单管理 API 层
import { getStorage, setStorage } from '@/utils/storage'
import { initMockData } from '@/utils/mockData'

const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms))

// 获取订单列表
export function getOrderList(params = {}) {
  return delay().then(() => {
    let orders = getStorage('orders', [])
    if (!orders.length) {
      initMockData()
      orders = getStorage('orders', [])
    }

    const { keyword, status, startDate, endDate, page = 1, pageSize = 10 } = params

    let filtered = [...orders]
    if (keyword) {
      filtered = filtered.filter(
        (o) => o.orderNo.includes(keyword) || o.userName.includes(keyword)
      )
    }
    if (status) {
      filtered = filtered.filter((o) => o.status === status)
    }
    if (startDate) {
      filtered = filtered.filter((o) => new Date(o.createdAt) >= new Date(startDate))
    }
    if (endDate) {
      filtered = filtered.filter((o) => new Date(o.createdAt) <= new Date(endDate))
    }

    filtered.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    const total = filtered.length
    const start = (page - 1) * pageSize
    const list = filtered.slice(start, start + pageSize)

    return { code: 200, data: { list, total }, message: 'success' }
  })
}

// 获取订单详情
export function getOrderDetail(id) {
  return delay().then(() => {
    const orders = getStorage('orders', [])
    const order = orders.find((o) => o.id === id)
    return { code: 200, data: order, message: 'success' }
  })
}

// 更新订单状态
export function updateOrderStatus(id, status) {
  return delay().then(() => {
    const orders = getStorage('orders', [])
    const index = orders.findIndex((o) => o.id === id)
    if (index > -1) {
      orders[index].status = status
      setStorage('orders', orders)
    }
    return { code: 200, message: '状态更新成功' }
  })
}

// 删除订单
export function deleteOrder(id) {
  return delay().then(() => {
    const orders = getStorage('orders', [])
    const filtered = orders.filter((o) => o.id !== id)
    setStorage('orders', filtered)
    return { code: 200, message: '删除成功' }
  })
}

// 批量发货
export function batchShipOrders(ids) {
  return delay().then(() => {
    const orders = getStorage('orders', [])
    orders.forEach((o) => {
      if (ids.includes(o.id) && o.status === 'pending') {
        o.status = 'shipped'
      }
    })
    setStorage('orders', orders)
    return { code: 200, message: `成功发货 ${ids.length} 单` }
  })
}

// 批量取消订单
export function batchCancelOrders(ids) {
  return delay().then(() => {
    const orders = getStorage('orders', [])
    orders.forEach((o) => {
      if (ids.includes(o.id) && o.status === 'pending') {
        o.status = 'cancelled'
      }
    })
    setStorage('orders', orders)
    return { code: 200, message: `成功取消 ${ids.length} 单` }
  })
}
