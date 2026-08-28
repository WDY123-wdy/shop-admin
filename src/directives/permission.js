// 自定义权限指令 v-permission
// 用法：<el-button v-permission="'product:add'">新增商品</el-button>
// 或：<el-button v-permission="['product:add', 'product:edit']">需要同时拥有多个权限</el-button>
import { useUserStore } from '@/store/user'

export default {
  mounted(el, binding) {
    checkPermission(el, binding)
  },
  updated(el, binding) {
    checkPermission(el, binding)
  }
}

function checkPermission(el, binding) {
  const { value } = binding
  const userStore = useUserStore()
  const permissions = userStore.permissions || []

  if (!value) return

  const required = Array.isArray(value) ? value : [value]
  const hasPermission = required.every((code) => permissions.includes(code))

  if (!hasPermission) {
    // 无权限：移除元素
    if (el.parentNode) {
      el.parentNode.removeChild(el)
    } else {
      el.style.display = 'none'
    }
  }
}
