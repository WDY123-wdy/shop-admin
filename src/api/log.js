// 操作日志 API 层
import { getStorage } from '@/utils/storage'

const delay = (ms = 150) => new Promise((resolve) => setTimeout(resolve, ms))

// 获取操作日志列表
export function getLogList(params = {}) {
  return delay().then(() => {
    const logs = getStorage('logs', [])
    const { keyword, startDate, endDate, page = 1, pageSize = 20 } = params

    let filtered = [...logs]
    if (keyword) {
      filtered = filtered.filter((l) => l.operator.includes(keyword) || l.detail.includes(keyword))
    }
    if (startDate) {
      filtered = filtered.filter((l) => new Date(l.time) >= new Date(startDate))
    }
    if (endDate) {
      filtered = filtered.filter((l) => new Date(l.time) <= new Date(endDate))
    }

    filtered.sort((a, b) => new Date(b.time) - new Date(a.time))
    const total = filtered.length
    const start = (page - 1) * pageSize
    const list = filtered.slice(start, start + pageSize)

    return { code: 200, data: { list, total }, message: 'success' }
  })
}
