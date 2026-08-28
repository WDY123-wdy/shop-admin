<template>
  <!-- 3D 商品预览通用组件
       使用方式：v-model:visible 控制显隐，:product-name 传入商品名称
       模型来源：Three.js 官方示例库免费 glTF 模型（DamagedHelmet）
       交互：左键旋转 · 滚轮缩放 · 右键平移
       网络加载失败时自动降级为内置几何体 -->
  <el-dialog
    v-model="visible"
    :title="`3D 预览 - ${productName}${modelName ? '（' + modelName + '）' : ''}`"
    width="820px"
    :close-on-click-modal="false"
    align-center
    @opened="handleOpened"
    @closed="handleClosed"
  >
    <div class="three-wrapper">
      <div ref="containerRef" class="three-container">
        <!-- 加载中状态 -->
        <div v-if="loading" class="three-loading">
          <el-icon class="is-loading" :size="32"><Loading /></el-icon>
          <span>{{ modelName ? modelName + ' 模型' : '3D 模型' }}加载中...</span>
        </div>
        <!-- 加载失败提示 -->
        <div v-if="loadError" class="three-error">
          <el-icon :size="32" color="#f56c6c"><WarningFilled /></el-icon>
          <span>模型加载失败，已显示备用模型</span>
        </div>
      </div>
      <div class="three-tip">
        <el-icon><InfoFilled /></el-icon>
        左键拖动旋转 · 滚轮缩放 · 右键拖动平移
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
import { ref, watch, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import { Loading, WarningFilled, InfoFilled } from '@element-plus/icons-vue'
import * as THREE from 'three'
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

const props = defineProps({
  visible: { type: Boolean, default: false },
  productName: { type: String, default: '商品' },
  modelName: { type: String, default: '' },
  // 可通过 prop 传入自定义模型 URL，默认使用 Three.js 官方示例模型
  modelUrl: {
    type: String,
    default: 'https://threejs.org/examples/models/gltf/DamagedHelmet/glTF/DamagedHelmet.gltf'
  }
})
const emit = defineEmits(['update:visible'])

const containerRef = ref(null)
const loading = ref(false)
const loadError = ref(false)

let scene = null
let camera = null
let renderer = null
let controls = null
let animationId = null
let modelGroup = null
let isInitialized = false

// 双向绑定
const visible = ref(props.visible)
watch(() => props.visible, (val) => {
  visible.value = val
})
watch(visible, (val) => {
  emit('update:visible', val)
})

// dialog 完全打开后再初始化（确保容器尺寸就绪）
function handleOpened() {
  if (isInitialized) return
  // 延迟一帧，确保 DOM 布局完成
  requestAnimationFrame(() => {
    initThree()
  })
}

// 初始化 Three.js 场景
function initThree() {
  if (!containerRef.value) return

  const container = containerRef.value
  const width = container.clientWidth || 760
  const height = 480

  // 场景
  scene = new THREE.Scene()
  scene.background = new THREE.Color(0x1a1a2e)

  // 相机
  camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 1000)
  camera.position.set(3, 2, 4)

  // 渲染器
  renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
  renderer.setSize(width, height)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1.2
  container.appendChild(renderer.domElement)

  // 轨道控制器
  controls = new OrbitControls(camera, renderer.domElement)
  controls.enableDamping = true
  controls.dampingFactor = 0.05
  controls.minDistance = 1.5
  controls.maxDistance = 12
  controls.target.set(0, 0, 0)

  // 光照系统：环境光 + 主光源 + 补光 + 轮廓光
  const ambientLight = new THREE.AmbientLight(0xffffff, 0.4)
  scene.add(ambientLight)

  // 主光源（带阴影）
  const mainLight = new THREE.DirectionalLight(0xffffff, 2.5)
  mainLight.position.set(5, 8, 5)
  mainLight.castShadow = true
  mainLight.shadow.mapSize.width = 2048
  mainLight.shadow.mapSize.height = 2048
  mainLight.shadow.camera.near = 0.5
  mainLight.shadow.camera.far = 50
  mainLight.shadow.camera.left = -5
  mainLight.shadow.camera.right = 5
  mainLight.shadow.camera.top = 5
  mainLight.shadow.camera.bottom = -5
  mainLight.shadow.bias = -0.001
  scene.add(mainLight)

  // 蓝色补光
  const fillLight = new THREE.PointLight(0x409eff, 1.5, 30)
  fillLight.position.set(-4, 2, -3)
  scene.add(fillLight)

  // 橙色轮廓光
  const rimLight = new THREE.PointLight(0xff6b35, 1.2, 30)
  rimLight.position.set(3, 1, -4)
  scene.add(rimLight)

  // 地面（接收阴影）
  const groundGeo = new THREE.CircleGeometry(8, 64)
  const groundMat = new THREE.MeshStandardMaterial({
    color: 0x16213e,
    roughness: 0.9,
    metalness: 0.1
  })
  const ground = new THREE.Mesh(groundGeo, groundMat)
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -1.2
  ground.receiveShadow = true
  scene.add(ground)

  // 网格辅助线（科技感）
  const gridHelper = new THREE.GridHelper(16, 32, 0x409eff, 0x1a3a5c)
  gridHelper.position.y = -1.19
  gridHelper.material.opacity = 0.3
  gridHelper.material.transparent = true
  scene.add(gridHelper)

  // 模型容器
  modelGroup = new THREE.Group()
  scene.add(modelGroup)

  isInitialized = true
  loading.value = true
  loadError.value = false

  // 加载 glTF 模型
  loadModel()

  // 启动动画循环
  animate()

  // 响应窗口大小
  window.addEventListener('resize', handleResize)
}

// 加载 glTF 模型
function loadModel() {
  const loader = new GLTFLoader()

  loader.load(
    props.modelUrl,
    (gltf) => {
      // 加载成功
      const model = gltf.scene

      // 计算模型包围盒，自动居中并缩放到合适大小
      const box = new THREE.Box3().setFromObject(model)
      const center = box.getCenter(new THREE.Vector3())
      const size = box.getSize(new THREE.Vector3())
      const maxDim = Math.max(size.x, size.y, size.z)
      const scale = 2.5 / maxDim // 缩放到约 2.5 单位大小

      model.position.sub(center) // 居中
      model.scale.setScalar(scale)

      // 开启阴影
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
          // 提升材质质感
          if (child.material) {
            child.material.envMapIntensity = 1.0
          }
        }
      })

      // 清空旧模型，添加新模型
      while (modelGroup.children.length > 0) {
        modelGroup.remove(modelGroup.children[0])
      }
      modelGroup.add(model)

      loading.value = false
      loadError.value = false
      ElMessage.success('3D 模型加载成功')
    },
    (xhr) => {
      // 加载进度
      if (xhr.total) {
        const percent = Math.round((xhr.loaded / xhr.total) * 100)
        // console.log(`模型加载进度: ${percent}%`)
      }
    },
    (error) => {
      // 加载失败，降级为内置几何体
      console.warn('3D 模型加载失败，使用备用模型:', error)
      loadError.value = true
      loading.value = false
      createFallbackModel()
    }
  )
}

// 备用模型：网络加载失败时显示（多几何体组合的展示品）
function createFallbackModel() {
  while (modelGroup.children.length > 0) {
    modelGroup.remove(modelGroup.children[0])
  }

  // 主体：圆环结（造型美观）
  const torusGeo = new THREE.TorusKnotGeometry(0.8, 0.28, 128, 32)
  const torusMat = new THREE.MeshStandardMaterial({
    color: 0x409eff,
    roughness: 0.2,
    metalness: 0.8
  })
  const torus = new THREE.Mesh(torusGeo, torusMat)
  torus.castShadow = true
  torus.receiveShadow = true
  modelGroup.add(torus)

  // 底部装饰球
  const sphereGeo = new THREE.SphereGeometry(0.3, 32, 32)
  const sphereMat = new THREE.MeshStandardMaterial({
    color: 0xf56c6c,
    roughness: 0.1,
    metalness: 0.9
  })
  const sphere = new THREE.Mesh(sphereGeo, sphereMat)
  sphere.position.set(1.5, -0.5, 0)
  sphere.castShadow = true
  modelGroup.add(sphere)
}

// 动画循环
function animate() {
  animationId = requestAnimationFrame(animate)
  if (modelGroup && modelGroup.children.length > 0) {
    modelGroup.rotation.y += 0.005
  }
  controls.update()
  renderer.render(scene, camera)
}

// 窗口 resize
function handleResize() {
  if (!containerRef.value || !camera || !renderer) return
  const width = containerRef.value.clientWidth || 760
  const height = 480
  camera.aspect = width / height
  camera.updateProjectionMatrix()
  renderer.setSize(width, height)
}

// 弹窗关闭时销毁资源
function handleClosed() {
  window.removeEventListener('resize', handleResize)
  if (animationId) {
    cancelAnimationFrame(animationId)
    animationId = null
  }
  if (controls) {
    controls.dispose()
    controls = null
  }
  if (renderer) {
    renderer.dispose()
    if (renderer.domElement && renderer.domElement.parentNode) {
      renderer.domElement.parentNode.removeChild(renderer.domElement)
    }
    renderer = null
  }
  scene = null
  camera = null
  modelGroup = null
  isInitialized = false
  loading.value = false
  loadError.value = false
}

onBeforeUnmount(() => {
  handleClosed()
})
</script>

<style lang="scss" scoped>
.three-wrapper {
  position: relative;
}

.three-container {
  position: relative;
  width: 100%;
  height: 480px;
  border-radius: 10px;
  overflow: hidden;
  background: #1a1a2e;

  :deep(canvas) {
    display: block;
  }
}

.three-loading,
.three-error {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 12px;
  color: #fff;
  font-size: 14px;
  background: rgba(26, 26, 46, 0.85);
  z-index: 10;
}

.three-loading {
  .el-icon {
    color: #409eff;
  }
}

.three-tip {
  margin-top: 14px;
  text-align: center;
  font-size: 13px;
  color: #909399;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 8px;
  background: #f5f7fa;
  border-radius: 6px;
}
</style>
