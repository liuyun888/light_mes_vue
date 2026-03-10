<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="120px"
      v-loading="formLoading"
    >
      <el-form-item label="授权开始时间" prop="authorizationStartTime">
        <el-date-picker
          v-model="formData.authorizationStartTime"
          value-format="YYYY-MM-DD"
          type="date"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="授权结束时间" prop="authorizationEndTime">
        <el-date-picker
          v-model="formData.authorizationEndTime"
          value-format="YYYY-MM-DD"
          type="date"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-240px"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { AuthorizationApi, AuthorizationDateVO } from '@/api/authorization/authorizationReview'

/** 转账每月限额 表单 */
defineOptions({ name: 'DateChangeForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('设置授权时间') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用

const formData = ref({
  id: undefined,
  authorizationStartTime: undefined,
  authorizationEndTime: undefined
})
const formRules = reactive({
  authorizationStartTime: [{ required: true, message: '授权开始时间不能为空', trigger: 'blur' }],
  authorizationEndTime: [{ required: true, message: '授权结束时间不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id: number) => {
  dialogVisible.value = true
  resetForm()

  // 获取详情
  await getAuthorizationInfo(id)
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
    const data = formData.value as unknown as AuthorizationDateVO

    await AuthorizationApi.adjustAuthorizationDate(data)
    message.success('设置授权日期成功')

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
    authorizationStartTime: undefined,
    authorizationEndTime: undefined
  }
  formRef.value?.resetFields()
}

/** 获得详情 */
const getAuthorizationInfo = async (id: number) => {
  const data = await AuthorizationApi.getAuthorizatioInfo({ id })
  formData.value.id = id
  formData.value.authorizationStartTime = data.validityBegin
  formData.value.authorizationEndTime = data.validityEnd
}
</script>
