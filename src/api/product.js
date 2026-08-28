// 商品管理 API 层
// 企业级标准：所有数据操作通过 API 层，当前为 Mock 模式直接操作 localStorage，
// 对接真实后端时只需将下方函数体改为 request.get/post/put/delete 调用
import { getStorage, setStorage } from '@/utils/storage'
import { initMockData } from '@/utils/mockData'

// 模拟网络延迟
const delay = (ms = 200) => new Promise((resolve) => setTimeout(resolve, ms))

// 获取商品列表（支持搜索、筛选、分页）
export function getProductList(params = {}) {
  return delay().then(() => {
    let products = getStorage('products', [])
    if (!products.length) {
      initMockData()
      products = getStorage('products', [])
    }

    const { keyword, category, status, page = 1, pageSize = 10 } = params

    let filtered = [...products]
    if (keyword) {
      filtered = filtered.filter((p) => p.name.includes(keyword))
    }
    if (category) {
      filtered = filtered.filter((p) => p.category === category)
    }
    if (status !== undefined && status !== '') {
      filtered = filtered.filter((p) => p.status === status)
    }

    const total = filtered.length
    const start = (page - 1) * pageSize
    const list = filtered.slice(start, start + pageSize)

    return { code: 200, data: { list, total }, message: 'success' }
  })
}

// 新增商品
export function addProduct(data) {
  return delay().then(() => {
    const products = getStorage('products', [])
    const newProduct = {
      ...data,
      id: 'P' + Date.now(),
      createdAt: new Date().toISOString()
    }
    products.unshift(newProduct)
    setStorage('products', products)
    return { code: 200, data: newProduct, message: '新增成功' }
  })
}

// 编辑商品
export function updateProduct(id, data) {
  return delay().then(() => {
    const products = getStorage('products', [])
    const index = products.findIndex((p) => p.id === id)
    if (index > -1) {
      products[index] = { ...products[index], ...data }
      setStorage('products', products)
    }
    return { code: 200, data: products[index], message: '更新成功' }
  })
}

// 删除商品
export function deleteProduct(id) {
  return delay().then(() => {
    const products = getStorage('products', [])
    const filtered = products.filter((p) => p.id !== id)
    setStorage('products', filtered)
    return { code: 200, message: '删除成功' }
  })
}

// 批量删除商品
export function batchDeleteProducts(ids) {
  return delay().then(() => {
    const products = getStorage('products', [])
    const filtered = products.filter((p) => !ids.includes(p.id))
    setStorage('products', filtered)
    return { code: 200, message: `成功删除 ${ids.length} 条商品` }
  })
}

// 批量更新商品状态
export function batchUpdateProductStatus(ids, status) {
  return delay().then(() => {
    const products = getStorage('products', [])
    products.forEach((p) => {
      if (ids.includes(p.id)) {
        p.status = status
      }
    })
    setStorage('products', products)
    return { code: 200, message: '状态更新成功' }
  })
}
