<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" :width="500">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="支付渠道" prop="payChannel">
        <el-select v-model="formData.payChannel" placeholder="请选择支付渠道" clearable>
          <el-option
            v-for="dict in payChannelLists"
            :key="dict.payChannelId"
            :label="dict.channelName"
            :value="dict.payChannelId"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="付款凭证号" prop="payNumber">
        <el-input v-model="formData.payNumber" placeholder="请输入付款凭证号" clearable />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { BankWaterBillApi } from '@/api/points/index'
// 下拉框数据
import { payChannelLists, payChannelListsInit } from '@/utils/dictLists'

/** 银行流水 列表 */
defineOptions({ name: 'PointsUnauditForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formData: any = ref({
  ids: undefined,
  payChannel: undefined,
  payNumber: undefined
})
const formRules = reactive({
  payChannel: [{ required: true, message: '请选择支付渠道', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (ids: number) => {
  // 下拉框数据实时更新
  payChannelListsInit()

  dialogVisible.value = true
  dialogTitle.value = t('更改支付渠道')
  resetForm()
  formData.value.ids = ids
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
    const res = await BankWaterBillApi.updateChannelWaterBill(formData.value)
    message.success(res.msg)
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
    ids: undefined,
    payChannel: undefined,
    payNumber: undefined
  }
  formRef.value?.resetFields()
}
</script>
