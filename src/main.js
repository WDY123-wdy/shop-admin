import { createApp } from 'vue'
import { createPinia } from 'pinia'
import ElementPlus from 'element-plus'
import 'element-plus/dist/index.css'
import 'element-plus/theme-chalk/dark/css-vars.css'
import zhCn from 'element-plus/es/locale/lang/zh-cn'
import * as ElementPlusIconsVue from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'

import App from './App.vue'
import router from './router'
import permission from '@/directives/permission'
import { initTheme } from '@/utils/theme'
import './styles/global.scss'

// 初始化主题（深色/浅色）
initTheme()

const app = createApp(App)

// 全量注册 Element Plus 图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component)
}

// 注册自定义权限指令 v-permission
app.directive('permission', permission)

// 全局错误处理：捕获 Vue 组件渲染/监听中的错误
app.config.errorHandler = (err, instance, info) => {
  console.error('[Vue Error]', err, info)
  if (import.meta.env.VITE_APP_ENV === 'development') {
    ElMessage.error(`系统异常：${err.message || '未知错误'}`)
  } else {
    ElMessage.error('系统出现异常，请刷新页面重试')
  }
}

// 全局未捕获 Promise 错误
window.addEventListener('unhandledrejection', (event) => {
  console.error('[Unhandled Promise Rejection]', event.reason)
  if (import.meta.env.VITE_APP_ENV === 'development') {
    ElMessage.warning(`未处理的异步异常：${event.reason?.message || '未知'}`)
  }
})

app.use(createPinia())
app.use(router)
app.use(ElementPlus, { locale: zhCn })

app.mount('#app')
