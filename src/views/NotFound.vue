<template>
  <div class="not-found">
    <div class="nf-content">
      <div class="nf-code">404</div>
      <div class="nf-title">页面走丢了</div>
      <div class="nf-desc">您访问的页面不存在或已被移除，请检查地址是否正确</div>
      <div class="nf-actions">
        <el-button type="primary" @click="goHome">返回首页</el-button>
        <el-button @click="goBack">返回上一页</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { useRouter } from 'vue-router'

const router = useRouter()

function goHome() {
  router.push('/dashboard')
}

function goBack() {
  router.back()
}
</script>

<style scoped lang="scss">
.not-found {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: calc(100vh - 120px);
  background: var(--bg-color, #f5f7fa);
}

.nf-content {
  text-align: center;
  padding: 40px;
}

.nf-code {
  font-size: 120px;
  font-weight: 800;
  line-height: 1;
  background: linear-gradient(135deg, #409eff, #67c23a);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 16px;
}

.nf-title {
  font-size: 24px;
  font-weight: 600;
  color: var(--text-primary, #303133);
  margin-bottom: 12px;
}

.nf-desc {
  font-size: 14px;
  color: var(--text-secondary, #909399);
  margin-bottom: 32px;
}

.nf-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}
</style>
