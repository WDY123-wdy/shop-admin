// 操作日志状态管理：自动记录所有数据变更操作
import { defineStore } from 'pinia'
import { getStorage, setStorage } from '@/utils/storage'
import { formatDate } from '@/utils/mockData'

export const useLogStore = defineStore('log', {
  state: () => ({
    logs: []
  }),

  getters: {
    total: (state) => state.logs.length
  },

  actions: {
    // 初始化
    init() {
      this.logs = getStorage('logs', [])
    },

    // 持久化
    persist() {
      setStorage('logs', this.logs)
    },

    /**
     * 添加操作日志
     * @param {string} type 操作类型
     * @param {string} detail 操作详情
     */
    addLog(type, detail) {
      // 从 localStorage 读取当前操作人（避免循环依赖 store）
      const username = getStorage('username', '系统')
      const log = {
        id: Date.now() + '_' + Math.random().toString(36).slice(2, 6),
        operator: username,
        type,
        detail,
        time: formatDate(new Date())
      }
      this.logs.unshift(log)
      // 最多保留 500 条
      if (this.logs.length > 500) {
        this.logs = this.logs.slice(0, 500)
      }
      this.persist()
    },

    // 清空日志
    clear() {
      this.logs = []
      this.persist()
    }
  }
})
