<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="出库单ID，关联 mes_outbound_order.id" prop="outboundOrderId">
        <el-input v-model="formData.outboundOrderId" placeholder="请输入出库单ID，关联 mes_outbound_order.id" />
      </el-form-item>
      <el-form-item label="产品ID" prop="productId">
        <el-input v-model="formData.productId" placeholder="请输入产品ID" />
      </el-form-item>
      <el-form-item label="产品名称（快照）" prop="productName">
        <el-input v-model="formData.productName" placeholder="请输入产品名称（快照）" />
      </el-form-item>
      <el-form-item label="产品编号（快照）" prop="productCode">
        <el-input v-model="formData.productCode" placeholder="请输入产品编号（快照）" />
      </el-form-item>
      <el-form-item label="出库数量" prop="qty">
        <el-input v-model="formData.qty" placeholder="请输入出库数量" />
      </el-form-item>
      <el-form-item label="计量单位ID（快照）" prop="unitId">
        <el-input v-model="formData.unitId" placeholder="请输入计量单位ID（快照）" />
      </el-form-item>
      <el-form-item label="计量单位名称（快照）" prop="unitName">
        <el-input v-model="formData.unitName" placeholder="请输入计量单位名称（快照）" />
      </el-form-item>
      <el-form-item label="明细备注" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入明细备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { OutboundItemApi, OutboundItemVO } from '@/api/mes/outbounditem'

/** 出库单明细 表单 */
defineOptions({ name: 'OutboundItemForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  outboundOrderId: undefined,
  productId: undefined,
  productName: undefined,
  productCode: undefined,
  qty: undefined,
  unitId: undefined,
  unitName: undefined,
  remark: undefined
})
const formRules = reactive({
  outboundOrderId: [{ required: true, message: '出库单ID，关联 mes_outbound_order.id不能为空', trigger: 'blur' }],
  productId: [{ required: true, message: '产品ID不能为空', trigger: 'blur' }],
  productName: [{ required: true, message: '产品名称（快照）不能为空', trigger: 'blur' }],
  productCode: [{ required: true, message: '产品编号（快照）不能为空', trigger: 'blur' }],
  qty: [{ required: true, message: '出库数量不能为空', trigger: 'blur' }]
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
      formData.value = await OutboundItemApi.getOutboundItem(id)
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
    const data = formData.value as unknown as OutboundItemVO
    if (formType.value === 'create') {
      await OutboundItemApi.createOutboundItem(data)
      message.success(t('common.createSuccess'))
    } else {
      await OutboundItemApi.updateOutboundItem(data)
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
    outboundOrderId: undefined,
    productId: undefined,
    productName: undefined,
    productCode: undefined,
    qty: undefined,
    unitId: undefined,
    unitName: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>