<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="入库单编号（租户内唯一）" prop="inboundNo">
        <el-input v-model="formData.inboundNo" placeholder="请输入入库单编号（租户内唯一）" />
      </el-form-item>
      <el-form-item label="入库类型：1生产入库 2采购入库 3其他入库" prop="inboundType">
        <el-select v-model="formData.inboundType" placeholder="请选择入库类型：1生产入库 2采购入库 3其他入库">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="关联工单ID（生产入库时填写）" prop="workOrderId">
        <el-input v-model="formData.workOrderId" placeholder="请输入关联工单ID（生产入库时填写）" />
      </el-form-item>
      <el-form-item label="关联工单编号（冗余快照）" prop="workOrderNo">
        <el-input v-model="formData.workOrderNo" placeholder="请输入关联工单编号（冗余快照）" />
      </el-form-item>
      <el-form-item label="状态：0待审核 1已审核 2已驳回" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="入库总数量" prop="totalQty">
        <el-input v-model="formData.totalQty" placeholder="请输入入库总数量" />
      </el-form-item>
      <el-form-item label="审核人用户ID" prop="approveUserId">
        <el-input v-model="formData.approveUserId" placeholder="请输入审核人用户ID" />
      </el-form-item>
      <el-form-item label="审核时间" prop="approveTime">
        <el-date-picker
          v-model="formData.approveTime"
          type="date"
          value-format="x"
          placeholder="选择审核时间"
        />
      </el-form-item>
      <el-form-item label="审核备注" prop="approveRemark">
        <el-input v-model="formData.approveRemark" placeholder="请输入审核备注" />
      </el-form-item>
      <el-form-item label="入库备注" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入入库备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { InboundOrderApi, InboundOrderVO } from '@/api/mes/inboundorder'

/** 入库单 表单 */
defineOptions({ name: 'InboundOrderForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  inboundNo: undefined,
  inboundType: undefined,
  workOrderId: undefined,
  workOrderNo: undefined,
  status: undefined,
  totalQty: undefined,
  approveUserId: undefined,
  approveTime: undefined,
  approveRemark: undefined,
  remark: undefined
})
const formRules = reactive({
  inboundNo: [{ required: true, message: '入库单编号（租户内唯一）不能为空', trigger: 'blur' }],
  inboundType: [{ required: true, message: '入库类型：1生产入库 2采购入库 3其他入库不能为空', trigger: 'change' }],
  status: [{ required: true, message: '状态：0待审核 1已审核 2已驳回不能为空', trigger: 'blur' }],
  totalQty: [{ required: true, message: '入库总数量不能为空', trigger: 'blur' }]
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
      formData.value = await InboundOrderApi.getInboundOrder(id)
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
    const data = formData.value as unknown as InboundOrderVO
    if (formType.value === 'create') {
      await InboundOrderApi.createInboundOrder(data)
      message.success(t('common.createSuccess'))
    } else {
      await InboundOrderApi.updateInboundOrder(data)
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
    inboundNo: undefined,
    inboundType: undefined,
    workOrderId: undefined,
    workOrderNo: undefined,
    status: undefined,
    totalQty: undefined,
    approveUserId: undefined,
    approveTime: undefined,
    approveRemark: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>