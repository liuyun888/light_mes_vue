<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="460">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="60px"
    >
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item label="" prop="mode">
            <el-radio-group v-model="formData.mode">
              <el-radio value="1">模式一</el-radio>
              <el-checkbox-group v-model="formData.mode1" :disabled="formData.mode !== '1'">
                <el-checkbox value="1">是否生成价值抵扣</el-checkbox>
                <el-checkbox value="2">是否平台支付</el-checkbox>
                <el-checkbox value="3">是否生成应结费用</el-checkbox>
                <el-checkbox value="4">是否平台支付</el-checkbox>
              </el-checkbox-group>
              <el-radio value="2">模式二</el-radio>
              <el-checkbox-group v-model="formData.mode2" :disabled="formData.mode !== '2'">
                <el-checkbox value="1">是否生成结算费用</el-checkbox>
                <el-checkbox value="2">是否平台支付</el-checkbox>
                <el-checkbox value="3">是否生成附加费用</el-checkbox>
                <el-checkbox value="4">是否平台支付</el-checkbox>
              </el-checkbox-group>
            </el-radio-group>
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

defineOptions({ name: 'PayForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const fromType = ref('create')
const formData = ref({
  mode: '',
  mode1: [],
  mode2: [],
})
const formRules = reactive<FormRules>({
  mode: [{ required: true, message: '支付模式不能为空', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref
const userList = ref<UserApi.UserVO[]>([]) // 用户列表
const formId = ref() // 机构id

/** 打开弹窗 */
const open = async (id: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('支付清单选项')
  resetForm()
  formLoading.value = true
  formId.value = id
  try {
    const data = await DeptApi.getPaymode(id)
    getPaymodeData(data)
  } finally {
    formLoading.value = false
  }
  // 获得用户列表
  userList.value = await UserApi.getSimpleUserList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 打开弹窗-转换formData值 */
const getPaymodeData = (data) => {
  if (data) {
    fromType.value = 'update'
    formData.value.mode = data.modeOne ? '1' : '2'
    formData.value.mode1 = []
    formData.value.mode2 = []
    if (data.modeOneRight) {
      formData.value.mode1.push('1')
    }
    if (data.modeOneRightIsplatform) {
      formData.value.mode1.push('2')
    }
    if (data.modeOneSettle) {
      formData.value.mode1.push('3')
    }
    if (data.modeOneSettleIsplatform) {
      formData.value.mode1.push('4')
    }
    if (data.modeTwoSettle) {
      formData.value.mode2.push('1')
    }
    if (data.modeTwoSettleIsplatform) {
      formData.value.mode2.push('2')
    }
    if (data.modeTwoRecharge) {
      formData.value.mode2.push('3')
    }
    if (data.modeTwoRechargeIsplatform) {
      formData.value.mode2.push('4')
    }
  } else {
    fromType.value = 'create'
    formData.value.mode = ''
    formData.value.mode1 = []
    formData.value.mode2 = []
  }
}

/** 提交表单-转换formData值 */
const changePaymodeData = (data) => {
  const newData:any = {}
  newData.modeOne = data.mode === '1' ? 1 : 0
  newData.modeOneRight = data.mode === '1' && data.mode1.indexOf('1') !== -1 ? 1 : 0
  newData.modeOneRightIsplatform = data.mode === '1' && data.mode1.indexOf('2') !== -1 ? 1 : 0
  newData.modeOneSettle = data.mode === '1' && data.mode1.indexOf('3') !== -1 ? 1 : 0
  newData.modeOneSettleIsplatform = data.mode === '1' && data.mode1.indexOf('4') !== -1 ? 1 : 0
  newData.modeTwo = data.mode === '2' ? 1 : 0
  newData.modeTwoSettle = data.mode === '2' && data.mode2.indexOf('1') !== -1 ? 1 : 0
  newData.modeTwoSettleIsplatform = data.mode === '2' && data.mode2.indexOf('2') !== -1 ? 1 : 0
  newData.modeTwoRecharge = data.mode === '2' && data.mode2.indexOf('3') !== -1 ? 1 : 0
  newData.modeTwoRechargeIsplatform = data.mode === '2' && data.mode2.indexOf('4') !== -1 ? 1 : 0
  return newData
}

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
    const data = changePaymodeData(formData.value)
    data.id = formId.value
    data.orgId = formId.value
    if (fromType.value === 'create') {
      await DeptApi.addPaymode(data)
      message.success(t('common.createSuccess'))
    } else {
      await DeptApi.updatePaymode(data)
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
    mode: '',
    mode1: [],
    mode2: [],
  }
  formRef.value?.resetFields()
}
</script>
