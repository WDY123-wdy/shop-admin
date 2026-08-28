<template>
  <!-- 新增/编辑商品弹窗
       使用方式：v-model:visible 控制显隐，:edit-data 传入编辑数据（为空则新增） -->
  <el-dialog
    v-model="visible"
    :title="isEdit ? '编辑商品' : '新增商品'"
    width="560px"
    :close-on-click-modal="false"
    @closed="handleClosed"
  >
    <el-form
      ref="formRef"
      :model="form"
      :rules="rules"
      label-width="90px"
      label-position="right"
    >
      <el-form-item label="商品名称" prop="name">
        <el-input v-model="form.name" placeholder="请输入商品名称（2-50字符）" maxlength="50" show-word-limit />
      </el-form-item>

      <el-form-item label="商品分类" prop="category">
        <el-select v-model="form.category" placeholder="请选择分类" style="width: 100%">
          <el-option v-for="cat in categories" :key="cat" :label="cat" :value="cat" />
        </el-select>
      </el-form-item>

      <el-form-item label="单价" prop="price">
        <el-input-number
          v-model="form.price"
          :min="0.01"
          :precision="2"
          :step="1"
          :controls="false"
          style="width: 100%"
          placeholder="请输入单价（大于0，最多两位小数）"
        />
      </el-form-item>

      <el-form-item label="库存" prop="stock">
        <el-input-number
          v-model="form.stock"
          :min="0"
          :step="1"
          :controls="false"
          style="width: 100%"
          placeholder="请输入库存（大于等于0的整数）"
        />
      </el-form-item>

      <el-form-item label="商品图片" prop="image">
        <el-upload
          class="image-uploader"
          :show-file-list="false"
          :auto-upload="false"
          accept="image/*"
          @change="handleImageChange"
        >
          <el-image v-if="form.image" :src="form.image" class="upload-image" fit="cover" />
          <div v-else class="upload-placeholder">
            <el-icon :size="28"><Plus /></el-icon>
            <span>上传图片</span>
          </div>
        </el-upload>
      </el-form-item>

      <el-form-item label="商品描述" prop="description">
        <el-input
          v-model="form.description"
          type="textarea"
          :rows="3"
          placeholder="请输入商品描述"
          maxlength="200"
          show-word-limit
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="submitting" @click="handleSubmit">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, watch, computed } from 'vue'
import { ElMessage } from 'element-plus'
import { Plus } from '@element-plus/icons-vue'
import { CATEGORIES, PRODUCT_STATUS } from '@/utils/mockData'

const props = defineProps({
  visible: { type: Boolean, default: false },
  editData: { type: Object, default: null }
})
const emit = defineEmits(['update:visible', 'success'])

const categories = CATEGORIES
const formRef = ref(null)
const submitting = ref(false)

const visible = ref(props.visible)
watch(() => props.visible, (val) => { visible.value = val })
watch(visible, (val) => { emit('update:visible', val) })

const isEdit = computed(() => !!props.editData)

// 表单默认值
const defaultForm = () => ({
  name: '',
  category: '',
  price: undefined,
  stock: undefined,
  image: '',
  description: '',
  status: PRODUCT_STATUS.ON
})

const form = reactive(defaultForm())

// 监听编辑数据，打开弹窗时回填
watch(
  () => [props.visible, props.editData],
  ([vis, data]) => {
    if (vis) {
      if (data) {
        Object.assign(form, data)
      } else {
        Object.assign(form, defaultForm())
      }
      // 重置校验
      formRef.value && formRef.value.clearValidate()
    }
  }
)

// 校验规则
const rules = {
  name: [
    { required: true, message: '请输入商品名称', trigger: 'blur' },
    { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
  ],
  category: [{ required: true, message: '请选择商品分类', trigger: 'change' }],
  price: [
    { required: true, message: '请输入单价', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value === undefined || value === null || value === '') {
          callback(new Error('请输入单价'))
        } else if (value <= 0) {
          callback(new Error('单价必须大于 0'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ],
  stock: [
    { required: true, message: '请输入库存', trigger: 'blur' },
    {
      validator: (rule, value, callback) => {
        if (value === undefined || value === null || value === '') {
          callback(new Error('请输入库存'))
        } else if (value < 0 || !Number.isInteger(value)) {
          callback(new Error('库存必须是大于等于 0 的整数'))
        } else {
          callback()
        }
      },
      trigger: 'blur'
    }
  ]
}

// 图片上传（纯前端转 base64）
function handleImageChange(file) {
  const reader = new FileReader()
  reader.onload = (e) => {
    form.image = e.target.result
  }
  reader.readAsDataURL(file.raw)
}

// 提交
function handleSubmit() {
  formRef.value.validate((valid) => {
    if (!valid) return
    submitting.value = true
    setTimeout(() => {
      emit('success', { ...form, price: Number(form.price), stock: Number(form.stock) })
      submitting.value = false
      visible.value = false
      ElMessage.success(isEdit.value ? '商品编辑成功' : '商品新增成功')
    }, 300)
  })
}

function handleClosed() {
  Object.assign(form, defaultForm())
  formRef.value && formRef.value.clearValidate()
}
</script>

<style lang="scss" scoped>
.image-uploader {
  :deep(.el-upload) {
    border: 1px dashed #dcdfe6;
    border-radius: 6px;
    cursor: pointer;
    overflow: hidden;
    transition: border-color 0.2s;
    width: 100px;
    height: 100px;
    display: flex;
    align-items: center;
    justify-content: center;

    &:hover {
      border-color: #409eff;
    }
  }
}

.upload-image {
  width: 100px;
  height: 100px;
}

.upload-placeholder {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #8c939d;
  font-size: 12px;
  gap: 4px;
}
</style>
