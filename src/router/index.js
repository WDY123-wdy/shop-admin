// 路由配置：路由懒加载 + 全局前置守卫（登录校验 + 权限拦截）
import { createRouter, createWebHashHistory } from 'vue-router'
import { useUserStore } from '@/store/user'

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: () => import('@/views/Login.vue'),
    meta: { title: '登录', requiresAuth: false }
  },
  {
    path: '/',
    component: () => import('@/views/Layout.vue'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/Dashboard.vue'),
        meta: { title: '工作台', icon: 'Odometer', roles: ['admin', 'operator'] }
      },
      {
        path: 'product',
        name: 'Product',
        component: () => import('@/views/ProductList.vue'),
        meta: { title: '商品管理', icon: 'Goods', roles: ['admin', 'operator'] }
      },
      {
        path: 'order',
        name: 'Order',
        component: () => import('@/views/OrderList.vue'),
        meta: { title: '订单管理', icon: 'List', roles: ['admin', 'operator'] }
      },
      {
        path: 'log',
        name: 'OperationLog',
        component: () => import('@/views/OperationLog.vue'),
        meta: { title: '操作日志', icon: 'Document', roles: ['admin'] }
      }
    ]
  },
  {
    path: '/403',
    name: 'Forbidden',
    component: () => import('@/views/Forbidden.vue'),
    meta: { title: '无权限', requiresAuth: false }
  },
  {
    path: '/404',
    name: 'NotFound',
    component: () => import('@/views/NotFound.vue'),
    meta: { title: '页面不存在', requiresAuth: false }
  },
  {
    path: '/:pathMatch(.*)*',
    redirect: '/404'
  }
]

const router = createRouter({
  history: createWebHashHistory(),
  routes
})

// 全局前置守卫：登录校验 + 权限拦截
router.beforeEach((to, from, next) => {
  const userStore = useUserStore()

  // 设置页面标题
  document.title = to.meta.title ? `${to.meta.title} - 商家管理后台` : '商家管理后台'

  // 公开页面（登录页、403）直接放行
  if (to.meta.requiresAuth === false) {
    // 已登录用户访问登录页，跳转到工作台
    if (to.name === 'Login' && userStore.isLoggedIn) {
      return next('/dashboard')
    }
    return next()
  }

  // 未登录访问内部页面 → 强制跳转登录页
  if (!userStore.isLoggedIn) {
    return next({ path: '/login', query: { redirect: to.fullPath } })
  }

  // 权限校验：检查当前角色是否可访问该路由
  if (to.meta.roles && !to.meta.roles.includes(userStore.role)) {
    return next('/403')
  }

  next()
})

export default router
