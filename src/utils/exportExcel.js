// Excel 导出工具（基于 SheetJS / xlsx）
// 纯前端实现，无需后端，直接生成 .xlsx 文件下载到本地

import * as XLSX from 'xlsx'

/**
 * 导出订单数据为 Excel
 * @param {Array} orders 订单列表
 * @param {string} filename 文件名（不含扩展名）
 */
export function exportOrdersToExcel(orders, filename = '订单数据') {
  if (!orders || !orders.length) {
    return { success: false, message: '没有可导出的订单数据' }
  }

  // 构造导出数据：商品明细合并为字符串
  const exportData = orders.map((order) => ({
    订单号: order.id,
    用户昵称: order.userNickname,
    联系电话: order.phone,
    收货地址: order.address,
    订单金额: order.payAmount,
    订单状态: order.status,
    下单时间: order.createdAt,
    商品明细: order.items
      .map((item) => `${item.name} x${item.quantity}`)
      .join('；')
  }))

  // 创建工作簿与工作表
  const worksheet = XLSX.utils.json_to_sheet(exportData)
  // 设置列宽
  worksheet['!cols'] = [
    { wch: 18 },
    { wch: 14 },
    { wch: 14 },
    { wch: 30 },
    { wch: 10 },
    { wch: 10 },
    { wch: 20 },
    { wch: 40 }
  ]

  const workbook = XLSX.utils.book_new()
  XLSX.utils.book_append_sheet(workbook, worksheet, '订单列表')

  // 触发浏览器下载
  const timestamp = new Date().toISOString().slice(0, 10)
  XLSX.writeFile(workbook, `${filename}_${timestamp}.xlsx`)

  return { success: true, count: orders.length }
}
