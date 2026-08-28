// 商品状态管理：商品 CRUD、批量上下架、批量删除
import { defineStore } from 'pinia'
import { getStorage, setStorage } from '@/utils/storage'
import { initMockData, PRODUCT_STATUS } from '@/utils/mockData'
import { useLogStore } from './log'

export const useProductStore = defineStore('product', {
  state: () => ({
    products: []
  }),

  getters: {
    // 商品总数
    total: (state) => state.products.length,
    // 上架商品数
    onSaleCount: (state) => state.products.filter((p) => p.status === PRODUCT_STATUS.ON).length,
    // 所有分类（去重）
    categoryList: (state) => [...new Set(state.products.map((p) => p.category))]
  },

  actions: {
    // 初始化：从 localStorage 读取，无数据则生成 Mock
    init() {
      const { products } = initMockData()
      this.products = products
    },

    // 持久化到 localStorage
    persist() {
      setStorage('products', this.products)
    },

    /**
     * 新增商品
     */
    addProduct(product) {
      const newProduct = {
        ...product,
        id: 'P' + String(10000 + this.products.length + Math.floor(Math.random() * 1000)),
        createdAt: new Date().toLocaleString('zh-CN', { hour12: false }).replace(/\//g, '-')
      }
      this.products.unshift(newProduct)
      this.persist()

      const logStore = useLogStore()
      logStore.addLog('新增商品', `新增商品：${newProduct.name}（${newProduct.id}）`)
      return newProduct
    },

    /**
     * 编辑商品
     */
    updateProduct(id, data) {
      const index = this.products.findIndex((p) => p.id === id)
      if (index === -1) return null
      this.products[index] = { ...this.products[index], ...data }
      this.persist()

      const logStore = useLogStore()
      logStore.addLog('编辑商品', `编辑商品：${this.products[index].name}（${id}）`)
      return this.products[index]
    },

    /**
     * 删除单个商品
     */
    deleteProduct(id) {
      const product = this.products.find((p) => p.id === id)
      this.products = this.products.filter((p) => p.id !== id)
      this.persist()

      if (product) {
        const logStore = useLogStore()
        logStore.addLog('删除商品', `删除商品：${product.name}（${id}）`)
      }
    },

    /**
     * 切换上下架状态
     */
    toggleStatus(id) {
      const product = this.products.find((p) => p.id === id)
      if (!product) return
      product.status = product.status === PRODUCT_STATUS.ON ? PRODUCT_STATUS.OFF : PRODUCT_STATUS.ON
      this.persist()

      const logStore = useLogStore()
      logStore.addLog('商品状态变更', `${product.status === PRODUCT_STATUS.ON ? '上架' : '下架'}商品：${product.name}（${id}）`)
    },

    /**
     * 批量上下架
     */
    batchUpdateStatus(ids, status) {
      ids.forEach((id) => {
        const p = this.products.find((item) => item.id === id)
        if (p) p.status = status
      })
      this.persist()

      const logStore = useLogStore()
      logStore.addLog('批量操作', `批量${status === PRODUCT_STATUS.ON ? '上架' : '下架'}商品 ${ids.length} 件`)
    },

    /**
     * 批量删除
     */
    batchDelete(ids) {
      this.products = this.products.filter((p) => !ids.includes(p.id))
      this.persist()

      const logStore = useLogStore()
      logStore.addLog('批量删除', `批量删除商品 ${ids.length} 件`)
    }
  }
})
