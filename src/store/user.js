// 用户状态管理：登录态、角色权限、权限码列表、退出登录
import { defineStore } from 'pinia'
import { getStorage, setStorage, removeStorage } from '@/utils/storage'
import { useLogStore } from './log'
import { ROLE_PERMISSIONS } from '@/utils/permissionCodes'

// 角色枚举
export const ROLES = {
  ADMIN: 'admin',
  OPERATOR: 'operator'
}

// 角色名称映射
export const ROLE_LABELS = {
  [ROLES.ADMIN]: '管理员',
  [ROLES.OPERATOR]: '普通操作员'
}

// 角色可访问的菜单（路由 name 列表）
const ROLE_MENUS = {
  [ROLES.ADMIN]: ['Dashboard', 'Product', 'Order', 'OperationLog'],
  [ROLES.OPERATOR]: ['Dashboard', 'Product', 'Order']
}

export const useUserStore = defineStore('user', {
  state: () => ({
    // 从 localStorage 恢复登录态
    username: getStorage('username', ''),
    role: getStorage('role', ''),
    token: getStorage('token', ''),
    // 权限码列表：登录后根据角色获取，模拟后端返回
    permissions: getStorage('permissions', [])
  }),

  getters: {
    // 是否已登录
    isLoggedIn: (state) => !!state.token,
    // 角色标签
    roleLabel: (state) => ROLE_LABELS[state.role] || '',
    // 是否管理员
    isAdmin: (state) => state.role === ROLES.ADMIN,
    // 可访问菜单
    accessibleMenus: (state) => ROLE_MENUS[state.role] || []
  },

  actions: {
    /**
     * 登录（模拟校验，任意非空账号密码即可）
     * 真实项目中：调用登录接口，后端返回 token + 权限码列表
     */
    login(username, password, role) {
      const token = 'mock_token_' + Date.now() + '_' + Math.random().toString(36).slice(2)
      // 根据角色获取权限码列表（模拟后端返回）
      const permissions = ROLE_PERMISSIONS[role] || []

      this.username = username
      this.role = role
      this.token = token
      this.permissions = permissions

      setStorage('username', username)
      setStorage('role', role)
      setStorage('token', token)
      setStorage('permissions', permissions)

      const logStore = useLogStore()
      logStore.addLog('用户登录', `${username}（${ROLE_LABELS[role]}）登录系统`)

      return { success: true }
    },

    /**
     * 退出登录：清除本地存储
     */
    logout() {
      const name = this.username
      if (name) {
        const logStore = useLogStore()
        logStore.addLog('用户退出', `${name} 退出登录`)
      }
      this.username = ''
      this.role = ''
      this.token = ''
      this.permissions = []
      removeStorage('username')
      removeStorage('role')
      removeStorage('token')
      removeStorage('permissions')
    },

    /**
     * 检查是否有某个操作权限（按钮级权限控制）
     * @param {string|string[]} permission 权限码或权限码数组
     */
    hasPermission(permission) {
      if (!permission) return true
      const codes = Array.isArray(permission) ? permission : [permission]
      return codes.every((code) => this.permissions.includes(code))
    },

    /**
     * 检查是否可访问某个路由（菜单级权限控制）
     * @param {string} routeName 路由 name
     */
    canAccessMenu(routeName) {
      return this.accessibleMenus.includes(routeName)
    }
  }
})
