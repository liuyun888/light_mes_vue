<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="拒绝原因" prop="refuseReason">
        <el-input v-model="formData.refuseReason" type="textarea" placeholder="请输入拒绝原因" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { AuthorizationApi, AuthorizationApproveVO } from '@/api/authorization/authorizationReview'

/** 转账每月限额 表单 */
defineOptions({ name: 'RefuseAuthorizationForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用

const formData = ref({
  id: undefined,
  approveType: undefined,
  refuseReason: undefined
})
const formRules = reactive({
  refuseReason: [{ required: true, message: '拒绝原因不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: number, id: number) => {
  dialogVisible.value = true
  dialogTitle.value = t(type === 1 ? '授权拒绝' : '续签拒绝')

  resetForm()

  if (type === 1) formData.value.approveType = 1
  else formData.value.approveType = 2
  formData.value.id = id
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
    const data = formData.value

    await AuthorizationApi.approveRefuse(data)
    message.success('拒绝成功')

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
    approveType: undefined,
    refuseReason: undefined
  }
  formRef.value?.resetFields()
}
</script>
