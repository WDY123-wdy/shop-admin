// 用户认证 API 层
import { getStorage, setStorage, removeStorage } from '@/utils/storage'
import { ROLE_PERMISSIONS } from '@/utils/permissionCodes'

const delay = (ms = 300) => new Promise((resolve) => setTimeout(resolve, ms))

// 登录
export function login(data) {
  return delay().then(() => {
    const { username, password, role } = data
    if (!username || !password) {
      return { code: 400, message: '账号和密码不能为空' }
    }
    const token = 'mock_token_' + Date.now() + '_' + Math.random().toString(36).slice(2)
    const permissions = ROLE_PERMISSIONS[role] || []

    setStorage('token', token)
    setStorage('username', username)
    setStorage('role', role)
    setStorage('permissions', permissions)

    return {
      code: 200,
      data: { token, username, role, permissions },
      message: '登录成功'
    }
  })
}

// 退出登录
export function logout() {
  return delay().then(() => {
    removeStorage('token')
    removeStorage('username')
    removeStorage('role')
    removeStorage('permissions')
    return { code: 200, message: '退出成功' }
  })
}

// 获取当前用户信息
export function getUserInfo() {
  return delay().then(() => {
    return {
      code: 200,
      data: {
        username: getStorage('username', ''),
        role: getStorage('role', ''),
        permissions: getStorage('permissions', [])
      },
      message: 'success'
    }
  })
}
