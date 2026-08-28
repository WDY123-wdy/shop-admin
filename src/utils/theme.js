// 主题管理：深色/浅色模式切换，持久化到 localStorage
import { getStorage, setStorage } from '@/utils/storage'

const THEME_KEY = 'app_theme'

// 初始化主题：读取本地存储或跟随系统
export function initTheme() {
  const saved = getStorage(THEME_KEY, '')
  if (saved) {
    applyTheme(saved)
    return saved
  }
  // 跟随系统偏好
  const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches
  const theme = prefersDark ? 'dark' : 'light'
  applyTheme(theme)
  return theme
}

// 应用主题
export function applyTheme(theme) {
  const html = document.documentElement
  if (theme === 'dark') {
    html.classList.add('dark')
  } else {
    html.classList.remove('dark')
  }
  setStorage(THEME_KEY, theme)
}

// 切换主题
export function toggleTheme() {
  const current = document.documentElement.classList.contains('dark') ? 'dark' : 'light'
  const next = current === 'dark' ? 'light' : 'dark'
  applyTheme(next)
  return next
}

// 获取当前主题
export function getCurrentTheme() {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'light'
}
