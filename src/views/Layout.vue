<template>
  <el-container class="layout-container">
    <!-- 左侧侧边栏 -->
    <el-aside :width="isCollapse ? '64px' : '220px'" class="layout-aside">
      <div class="logo-area">
        <div class="logo-icon-wrap">
          <el-icon class="logo-icon"><Shop /></el-icon>
        </div>
        <span v-show="!isCollapse" class="logo-text">商家管理后台</span>
      </div>
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :collapse-transition="false"
        router
        background-color="#001529"
        text-color="#8c9ebd"
        active-text-color="#ffffff"
        class="side-menu"
      >
        <el-menu-item
          v-for="item in menuList"
          :key="item.path"
          :index="item.path"
        >
          <el-icon class="menu-icon"><component :is="item.icon" /></el-icon>
          <template #title>{{ item.title }}</template>
        </el-menu-item>
      </el-menu>
      <!-- 侧边栏底部版本信息 -->
      <div v-show="!isCollapse" class="aside-footer">
        <div class="footer-line"></div>
        <span class="footer-text">v1.0.0 · Mock 版</span>
      </div>
    </el-aside>

    <el-container class="layout-main">
      <!-- 顶部状态栏 -->
      <el-header class="layout-header">
        <div class="header-left">
          <el-icon class="collapse-btn" @click="isCollapse = !isCollapse">
            <Fold v-if="!isCollapse" />
            <Expand v-else />
          </el-icon>
          <!-- 面包屑 -->
          <el-breadcrumb separator="/" class="header-breadcrumb">
            <el-breadcrumb-item :to="{ path: '/dashboard' }">
              <el-icon><HomeFilled /></el-icon>
              <span>首页</span>
            </el-breadcrumb-item>
            <el-breadcrumb-item v-if="currentRoute.meta.title">
              {{ currentRoute.meta.title }}
            </el-breadcrumb-item>
          </el-breadcrumb>
        </div>

        <div class="header-right">
          <!-- 刷新按钮 -->
          <el-tooltip content="刷新数据" placement="bottom">
            <el-icon class="header-action" @click="refreshData"><Refresh /></el-icon>
          </el-tooltip>
          <!-- 主题切换 -->
          <el-tooltip :content="isDark ? '切换浅色模式' : '切换深色模式'" placement="bottom">
            <el-icon class="header-action" @click="toggleDark">
              <Moon v-if="isDark" />
              <Sunny v-else />
            </el-icon>
          </el-tooltip>
          <el-tag :type="userStore.isAdmin ? 'danger' : 'info'" size="small" effect="dark" class="role-tag">
            {{ userStore.roleLabel }}
          </el-tag>
          <el-dropdown @command="handleCommand" trigger="click">
            <div class="user-info">
              <el-avatar :size="34" class="user-avatar">
                {{ userStore.username.charAt(0).toUpperCase() }}
              </el-avatar>
              <div class="user-detail">
                <span class="username">{{ userStore.username }}</span>
                <span class="user-role">{{ userStore.roleLabel }}</span>
              </div>
              <el-icon class="arrow-icon"><ArrowDown /></el-icon>
            </div>
            <template #dropdown>
              <el-dropdown-menu>
                <el-dropdown-item disabled>
                  <el-icon><User /></el-icon>当前用户：{{ userStore.username }}
                </el-dropdown-item>
                <el-dropdown-item command="logout" divided>
                  <el-icon><SwitchButton /></el-icon>退出登录
                </el-dropdown-item>
              </el-dropdown-menu>
            </template>
          </el-dropdown>
        </div>
      </el-header>

      <!-- 右侧内容区 -->
      <el-main class="layout-content">
        <router-view v-slot="{ Component }">
          <transition name="fade" mode="out-in">
            <component :is="Component" />
          </transition>
        </router-view>
      </el-main>
    </el-container>
  </el-container>
</template>

<script setup>
import { ref, computed, onMounted, watchEffect, onBeforeUnmount } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessageBox, ElMessage } from 'element-plus'
import { useUserStore } from '@/store/user'
import { useProductStore } from '@/store/product'
import { useOrderStore } from '@/store/order'
import { useLogStore } from '@/store/log'
import { toggleTheme, getCurrentTheme } from '@/utils/theme'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const productStore = useProductStore()
const orderStore = useOrderStore()
const logStore = useLogStore()

const isCollapse = ref(false)
const currentRoute = ref(route)
const isDark = ref(getCurrentTheme() === 'dark')

// 切换深色/浅色主题
function toggleDark() {
  toggleTheme()
  isDark.value = getCurrentTheme() === 'dark'
  ElMessage.success(isDark.value ? '已切换到深色模式' : '已切换到浅色模式')
}

// 初始化数据
onMounted(() => {
  productStore.init()
  orderStore.init()
  logStore.init()
})

watchEffect(() => {
  currentRoute.value = route
})

const activeMenu = computed(() => route.path)

// 根据角色过滤菜单
const menuList = computed(() => {
  const allMenus = [
    { path: '/dashboard', title: '工作台', icon: 'Odometer' },
    { path: '/product', title: '商品管理', icon: 'Goods' },
    { path: '/order', title: '订单管理', icon: 'List' },
    { path: '/log', title: '操作日志', icon: 'Document' }
  ]
  return allMenus.filter((m) => userStore.canAccessMenu(
    m.path === '/dashboard' ? 'Dashboard' :
    m.path === '/product' ? 'Product' :
    m.path === '/order' ? 'Order' : 'OperationLog'
  ))
})

// 响应式：屏幕宽度小于 1200px 自动折叠
function checkScreenWidth() {
  if (window.innerWidth < 1200) {
    isCollapse.value = true
  }
}
onMounted(() => {
  checkScreenWidth()
  window.addEventListener('resize', checkScreenWidth)
})
onBeforeUnmount(() => {
  window.removeEventListener('resize', checkScreenWidth)
})

// 刷新数据（重新从 localStorage 读取）
function refreshData() {
  productStore.init()
  orderStore.init()
  logStore.init()
  ElMessage.success('数据已刷新')
}

function handleCommand(command) {
  if (command === 'logout') {
    ElMessageBox.confirm('确定要退出登录吗？', '提示', {
      confirmButtonText: '确定退出',
      cancelButtonText: '取消',
      type: 'warning'
    })
      .then(() => {
        userStore.logout()
        ElMessage.success('已退出登录')
        router.push('/login')
      })
      .catch(() => {})
  }
}
</script>

<style lang="scss" scoped>
.layout-container {
  height: 100vh;
}

.layout-aside {
  background: linear-gradient(180deg, #001529 0%, #002140 100%);
  transition: width 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  overflow: hidden;
  display: flex;
  flex-direction: column;
  position: relative;
}

.logo-area {
  height: 64px;
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
  padding: 0 20px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.06);
  flex-shrink: 0;

  .logo-icon-wrap {
    width: 36px;
    height: 36px;
    border-radius: 10px;
    background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
    display: flex;
    align-items: center;
    justify-content: center;
    flex-shrink: 0;
    box-shadow: 0 4px 12px rgba(64, 158, 255, 0.4);
  }

  .logo-icon {
    font-size: 20px;
    color: #fff;
  }

  .logo-text {
    color: #fff;
    font-size: 16px;
    font-weight: 700;
    white-space: nowrap;
    letter-spacing: 0.5px;
  }
}

.side-menu {
  border-right: none;
  flex: 1;
  padding-top: 8px;

  :deep(.el-menu-item) {
    height: 48px;
    line-height: 48px;
    margin: 2px 10px;
    border-radius: 8px;
    width: calc(100% - 20px);

    &:hover {
      background: rgba(64, 158, 255, 0.12) !important;
      color: #fff !important;
    }

    &.is-active {
      background: linear-gradient(90deg, rgba(64, 158, 255, 0.25) 0%, rgba(64, 158, 255, 0.08) 100%) !important;
      color: #fff !important;
      box-shadow: inset 3px 0 0 #409eff;
    }

    .menu-icon {
      font-size: 18px;
    }
  }
}

.aside-footer {
  padding: 12px 20px;
  flex-shrink: 0;

  .footer-line {
    height: 1px;
    background: rgba(255, 255, 255, 0.06);
    margin-bottom: 10px;
  }

  .footer-text {
    font-size: 11px;
    color: rgba(255, 255, 255, 0.25);
    letter-spacing: 0.5px;
  }
}

.layout-main {
  display: flex;
  flex-direction: column;
  overflow: hidden;
}

.layout-header {
  height: 64px;
  background: #fff;
  border-bottom: 1px solid #eef0f3;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 24px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.03);
  flex-shrink: 0;
}

.header-left {
  display: flex;
  align-items: center;
  gap: 18px;
}

.collapse-btn {
  font-size: 20px;
  cursor: pointer;
  color: #606266;
  transition: all 0.2s;
  padding: 6px;
  border-radius: 6px;

  &:hover {
    color: #409eff;
    background: #ecf5ff;
  }
}

.header-breadcrumb {
  :deep(.el-breadcrumb__item) {
    .el-breadcrumb__inner {
      display: flex;
      align-items: center;
      gap: 4px;
      font-size: 14px;
    }

    &:last-child .el-breadcrumb__inner {
      color: #303133;
      font-weight: 500;
    }
  }
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.header-action {
  font-size: 18px;
  color: #909399;
  cursor: pointer;
  padding: 6px;
  border-radius: 6px;
  transition: all 0.2s;

  &:hover {
    color: #409eff;
    background: #ecf5ff;
  }
}

.role-tag {
  font-weight: 500;
}

.user-info {
  display: flex;
  align-items: center;
  gap: 10px;
  cursor: pointer;
  padding: 4px 10px;
  border-radius: 8px;
  transition: background 0.2s;

  &:hover {
    background: #f5f7fa;
  }
}

.user-avatar {
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  color: #fff;
  font-weight: 600;
  font-size: 14px;
  box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
}

.user-detail {
  display: flex;
  flex-direction: column;
  line-height: 1.3;

  .username {
    font-size: 14px;
    color: #303133;
    font-weight: 500;
  }

  .user-role {
    font-size: 11px;
    color: #909399;
  }
}

.arrow-icon {
  color: #c0c4cc;
  font-size: 12px;
}

.layout-content {
  background: #f0f2f5;
  padding: 0;
  overflow-y: auto;
  flex: 1;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.25s ease, transform 0.25s ease;
}
.fade-enter-from {
  opacity: 0;
  transform: translateY(8px);
}
.fade-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
