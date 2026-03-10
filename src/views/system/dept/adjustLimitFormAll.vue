<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="460">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      label-width="80px"
    >
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="月度限额" prop="amount" :rules="{ required: true, message: '月度限额不能为空', trigger: 'blur' }">
            <el-input-number v-model="formData.amount" :precision="2" style="width: 100%;"/>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as DeptApi from '@/api/system/dept'
import * as UserApi from '@/api/system/user'
import { CommonStatusEnum } from '@/utils/constants'
import { FormRules } from 'element-plus'

defineOptions({ name: 'adjustLimitFormAll' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formRef = ref() // 表单 Ref
const userList = ref<UserApi.UserVO[]>([]) // 用户列表
const formData = ref({
  amount: undefined
}) // 月度限额

/** 打开弹窗 */
const open = async () => {
  dialogVisible.value = true
  dialogTitle.value = t('月度限额')
  resetForm()
  formLoading.value = true
  try {
    const data = await DeptApi.getdeptLimit()
    formData.value.amount = Number(data)
  } finally {
    formLoading.value = false
  }
  // 获得用户列表
  userList.value = await UserApi.getSimpleUserList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const params = {
      amount: formData.value.amount + ''
    }
    await DeptApi.updatedeptLimit(params)
    message.success(t('common.updateSuccess'))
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
    amount: undefined
  }
  formRef.value?.resetFields()
}
</script>
