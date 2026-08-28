<template>
  <div class="login-page">
    <!-- 动态背景装饰 -->
    <div class="bg-decoration">
      <div class="bg-circle circle-1"></div>
      <div class="bg-circle circle-2"></div>
      <div class="bg-circle circle-3"></div>
      <div class="bg-grid"></div>
    </div>

    <div class="login-content">
      <!-- 左侧品牌展示区 -->
      <div class="brand-section">
        <div class="brand-logo">
          <el-icon :size="48"><Shop /></el-icon>
        </div>
        <h1 class="brand-title">商家管理后台</h1>
        <p class="brand-subtitle">Shop Admin Management System</p>
        <div class="brand-features">
          <div class="feature-item">
            <el-icon :size="20"><DataAnalysis /></el-icon>
            <span>数据可视化看板</span>
          </div>
          <div class="feature-item">
            <el-icon :size="20"><Goods /></el-icon>
            <span>商品订单全流程</span>
          </div>
          <div class="feature-item">
            <el-icon :size="20"><Lock /></el-icon>
            <span>角色权限管控</span>
          </div>
        </div>
      </div>

      <!-- 右侧登录表单 -->
      <div class="login-box">
        <div class="login-header">
          <h2 class="login-title">欢迎登录</h2>
          <p class="login-desc">请输入您的账号信息</p>
        </div>

        <el-form
          ref="formRef"
          :model="form"
          :rules="rules"
          class="login-form"
          @keyup.enter="handleLogin"
        >
          <el-form-item prop="username">
            <el-input
              v-model="form.username"
              placeholder="请输入账号"
              size="large"
              :prefix-icon="User"
              clearable
              class="login-input"
            />
          </el-form-item>

          <el-form-item prop="password">
            <el-input
              v-model="form.password"
              type="password"
              placeholder="请输入密码"
              size="large"
              :prefix-icon="Lock"
              show-password
              clearable
              class="login-input"
            />
          </el-form-item>

          <el-form-item prop="role">
            <el-select v-model="form.role" placeholder="请选择角色" size="large" class="login-input">
              <el-option label="管理员（全部权限）" value="admin">
                <div class="role-option">
                  <el-icon color="#f56c6c"><Avatar /></el-icon>
                  <span>管理员</span>
                  <el-tag size="small" type="danger">全部权限</el-tag>
                </div>
              </el-option>
              <el-option label="普通操作员（仅查看）" value="operator">
                <div class="role-option">
                  <el-icon color="#909399"><User /></el-icon>
                  <span>普通操作员</span>
                  <el-tag size="small" type="info">仅查看</el-tag>
                </div>
              </el-option>
            </el-select>
          </el-form-item>

          <el-form-item>
            <el-button
              type="primary"
              size="large"
              class="login-btn"
              :loading="loading"
              @click="handleLogin"
            >
              <span v-if="!loading">登 录</span>
              <span v-else>登录中...</span>
            </el-button>
          </el-form-item>
        </el-form>

        <div class="login-tip">
          <el-alert type="info" :closable="false" show-icon>
            <template #title>
              演示提示：任意非空账号密码即可登录，选择不同角色体验权限差异
            </template>
          </el-alert>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import { ElMessage } from 'element-plus'
import { User, Lock, Shop, DataAnalysis, Goods, Avatar } from '@element-plus/icons-vue'
import { useUserStore } from '@/store/user'

const router = useRouter()
const route = useRoute()
const userStore = useUserStore()

const formRef = ref(null)
const loading = ref(false)

const form = reactive({
  username: '',
  password: '',
  role: 'admin'
})

const rules = {
  username: [{ required: true, message: '请输入账号', trigger: 'blur' }],
  password: [{ required: true, message: '请输入密码', trigger: 'blur' }],
  role: [{ required: true, message: '请选择角色', trigger: 'change' }]
}

function handleLogin() {
  formRef.value.validate((valid) => {
    if (!valid) return
    loading.value = true
    setTimeout(() => {
      userStore.login(form.username, form.password, form.role)
      ElMessage.success('登录成功，欢迎回来！')
      loading.value = false
      const redirect = route.query.redirect || '/dashboard'
      router.push(redirect)
    }, 600)
  })
}
</script>

<style lang="scss" scoped>
.login-page {
  position: relative;
  width: 100%;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  overflow: hidden;
  background: linear-gradient(135deg, #0f172a 0%, #1e3a5f 50%, #0f172a 100%);
}

.bg-decoration {
  position: absolute;
  inset: 0;
  overflow: hidden;
  z-index: 0;
}

.bg-circle {
  position: absolute;
  border-radius: 50%;
  filter: blur(80px);
  opacity: 0.4;
  animation: float 8s ease-in-out infinite;

  &.circle-1 {
    width: 400px;
    height: 400px;
    background: #409eff;
    top: -100px;
    right: -50px;
  }

  &.circle-2 {
    width: 350px;
    height: 350px;
    background: #67c23a;
    bottom: -80px;
    left: -60px;
    animation-delay: -3s;
  }

  &.circle-3 {
    width: 300px;
    height: 300px;
    background: #9c27b0;
    top: 50%;
    left: 50%;
    transform: translate(-50%, -50%);
    animation-delay: -5s;
    opacity: 0.2;
  }
}

@keyframes float {
  0%, 100% { transform: translate(0, 0) scale(1); }
  50% { transform: translate(30px, -30px) scale(1.1); }
}

.bg-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(255,255,255,0.03) 1px, transparent 1px),
    linear-gradient(90deg, rgba(255,255,255,0.03) 1px, transparent 1px);
  background-size: 40px 40px;
}

.login-content {
  position: relative;
  z-index: 1;
  display: flex;
  width: 900px;
  max-width: 95vw;
  min-height: 560px;
  background: rgba(255, 255, 255, 0.97);
  border-radius: 20px;
  box-shadow: 0 25px 80px rgba(0, 0, 0, 0.4);
  overflow: hidden;
}

.brand-section {
  flex: 1;
  background: linear-gradient(160deg, #1e3a5f 0%, #0f172a 100%);
  padding: 50px 40px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  color: #fff;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    width: 300px;
    height: 300px;
    border-radius: 50%;
    background: radial-gradient(circle, rgba(64,158,255,0.2) 0%, transparent 70%);
    top: -100px;
    right: -100px;
  }
}

.brand-logo {
  width: 72px;
  height: 72px;
  border-radius: 18px;
  background: linear-gradient(135deg, #409eff 0%, #66b1ff 100%);
  display: flex;
  align-items: center;
  justify-content: center;
  margin-bottom: 24px;
  box-shadow: 0 8px 24px rgba(64, 158, 255, 0.4);
  color: #fff;
}

.brand-title {
  font-size: 30px;
  font-weight: 800;
  margin-bottom: 8px;
  letter-spacing: 1px;
}

.brand-subtitle {
  font-size: 13px;
  color: rgba(255, 255, 255, 0.5);
  letter-spacing: 2px;
  margin-bottom: 40px;
}

.brand-features {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.feature-item {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 14px;
  color: rgba(255, 255, 255, 0.8);
  padding: 10px 14px;
  background: rgba(255, 255, 255, 0.05);
  border-radius: 10px;
  border: 1px solid rgba(255, 255, 255, 0.08);
  transition: all 0.3s;

  &:hover {
    background: rgba(64, 158, 255, 0.15);
    border-color: rgba(64, 158, 255, 0.3);
    transform: translateX(4px);
  }

  .el-icon {
    color: #409eff;
  }
}

.login-box {
  width: 440px;
  padding: 50px 45px;
  display: flex;
  flex-direction: column;
  justify-content: center;
}

.login-header {
  margin-bottom: 32px;
}

.login-title {
  font-size: 26px;
  font-weight: 700;
  color: #303133;
  margin-bottom: 6px;
}

.login-desc {
  font-size: 14px;
  color: #909399;
}

.login-form {
  .el-form-item {
    margin-bottom: 22px;
  }
}

.login-input {
  :deep(.el-input__wrapper) {
    border-radius: 10px;
    padding: 4px 15px;
    box-shadow: 0 0 0 1px #e4e7ed inset;
    transition: all 0.2s;

    &:hover {
      box-shadow: 0 0 0 1px #c0c4cc inset;
    }

    &.is-focus {
      box-shadow: 0 0 0 2px rgba(64, 158, 255, 0.2) inset;
    }
  }
}

.role-option {
  display: flex;
  align-items: center;
  gap: 8px;

  .el-tag {
    margin-left: auto;
  }
}

.login-btn {
  width: 100%;
  font-size: 16px;
  letter-spacing: 6px;
  height: 46px;
  border-radius: 10px;
  background: linear-gradient(135deg, #409eff 0%, #337ecc 100%);
  border: none;
  box-shadow: 0 4px 16px rgba(64, 158, 255, 0.35);
  transition: all 0.3s;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 6px 20px rgba(64, 158, 255, 0.45);
  }

  &:active {
    transform: translateY(0);
  }
}

.login-tip {
  margin-top: 8px;

  :deep(.el-alert) {
    border-radius: 8px;
  }
}

@media (max-width: 768px) {
  .brand-section {
    display: none;
  }
  .login-box {
    width: 100%;
  }
}
</style>
