<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <el-form-item label="IP地址" prop="ip">
        <el-input 
          v-model="formData.ip" 
          placeholder="请输入IP地址，如：192.168.1.1"
          clearable
          maxlength="50"
        />
        <div style="color: #909399; font-size: 12px; margin-top: 4px">
          支持IPv4地址格式，保存后将自动生成加密密钥
        </div>
      </el-form-item>
      <el-form-item label="加密密钥" v-if="formType === 'update' && formData.secretKey">
        <el-input 
          v-model="formData.secretKey" 
          readonly
          disabled
          style="cursor: not-allowed"
        >
          <template #append>
            <el-button @click="copySecretKey" :icon="CopyDocument">复制</el-button>
          </template>
        </el-input>
        <div style="color: #909399; font-size: 12px; margin-top: 4px">
          加密密钥由系统自动生成，修改IP地址后将自动更新
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { CopyDocument } from '@element-plus/icons-vue'
import { WhitelistApi, WhitelistVO } from '@/api/backend/whitelist'

/** IP白名单 表单 */
defineOptions({ name: 'WhitelistForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  ip: undefined,
  secretKey: undefined,
})
const formRules = reactive({
  ip: [
    { required: true, message: 'IP地址不能为空', trigger: 'blur' },
    {
      pattern: /^(\d{1,3}\.){3}\d{1,3}$/,
      message: '请输入正确的IP地址格式',
      trigger: 'blur'
    }
  ],
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await WhitelistApi.getWhitelist(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as WhitelistVO
    if (formType.value === 'create') {
      await WhitelistApi.createWhitelist(data)
      message.success(t('common.createSuccess'))
    } else {
      await WhitelistApi.updateWhitelist(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    ip: undefined,
    secretKey: undefined,
  }
  formRef.value?.resetFields()
}

/** 复制密钥 */
const copySecretKey = () => {
  if (!formData.value.secretKey) return
  navigator.clipboard.writeText(formData.value.secretKey).then(() => {
    message.success('密钥已复制到剪贴板')
  }).catch(() => {
    message.error('复制失败，请手动复制')
  })
}
</script>
