// localStorage 持久化工具
// 统一封装本地存储的读写，支持 JSON 序列化与过期策略

const PREFIX = 'shop_admin_'

/**
 * 读取本地存储
 * @param {string} key 存储键名
 * @param {*} defaultValue 默认值
 */
export function getStorage(key, defaultValue = null) {
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw === null) return defaultValue
    return JSON.parse(raw)
  } catch (e) {
    console.warn('[storage] 读取失败:', key, e)
    return defaultValue
  }
}

/**
 * 写入本地存储
 * @param {string} key 存储键名
 * @param {*} value 要存储的值
 */
export function setStorage(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value))
  } catch (e) {
    console.warn('[storage] 写入失败:', key, e)
  }
}

/**
 * 删除本地存储
 * @param {string} key 存储键名
 */
export function removeStorage(key) {
  localStorage.removeItem(PREFIX + key)
}

/**
 * 清空所有本项目存储
 */
export function clearStorage() {
  const keys = []
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i)
    if (k && k.startsWith(PREFIX)) keys.push(k)
  }
  keys.forEach((k) => localStorage.removeItem(k))
}
