// axios 请求封装：请求/响应拦截器、统一错误处理、Token 注入、超时配置
// 企业级中后台标准 API 层，当前为 Mock 模式直接操作 localStorage，
// 对接真实后端时只需修改 baseURL 并移除 mock 逻辑
import axios from 'axios'
import { ElMessage } from 'element-plus'
import { getStorage, removeStorage } from '@/utils/storage'

// 创建 axios 实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/api',
  timeout: parseInt(import.meta.env.VITE_API_TIMEOUT) || 15000,
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
})

// 请求拦截器：注入 Token
service.interceptors.request.use(
  (config) => {
    const token = getStorage('token', '')
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  (error) => {
    console.error('[Request Error]', error)
    return Promise.reject(error)
  }
)

// 响应拦截器：统一处理响应和错误
service.interceptors.response.use(
  (response) => {
    const res = response.data
    // 业务状态码处理（真实项目中根据后端约定）
    if (res.code !== undefined && res.code !== 200) {
      ElMessage.error(res.message || '请求失败')
      // Token 过期或无效
      if (res.code === 401) {
        removeStorage('token')
        removeStorage('username')
        removeStorage('role')
        removeStorage('permissions')
        window.location.href = '/#/login'
      }
      return Promise.reject(new Error(res.message || 'Error'))
    }
    return res
  },
  (error) => {
    console.error('[Response Error]', error)
    let message = '网络请求失败，请检查网络连接'
    if (error.response) {
      switch (error.response.status) {
        case 400:
          message = '请求参数错误'
          break
        case 401:
          message = '登录已过期，请重新登录'
          removeStorage('token')
          window.location.href = '/#/login'
          break
        case 403:
          message = '没有权限执行此操作'
          break
        case 404:
          message = '请求的资源不存在'
          break
        case 500:
          message = '服务器内部错误'
          break
        default:
          message = `请求失败（${error.response.status}）`
      }
    } else if (error.code === 'ECONNABORTED') {
      message = '请求超时，请稍后重试'
    }
    ElMessage.error(message)
    return Promise.reject(error)
  }
)

export default service
