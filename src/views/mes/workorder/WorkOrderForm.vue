<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="工单编号（租户内唯一）" prop="orderNo">
        <el-input v-model="formData.orderNo" placeholder="请输入工单编号（租户内唯一）" />
      </el-form-item>
      <el-form-item label="产品ID" prop="productId">
        <el-input v-model="formData.productId" placeholder="请输入产品ID" />
      </el-form-item>
      <el-form-item label="产品名称（快照，创建时固化）" prop="productName">
        <el-input v-model="formData.productName" placeholder="请输入产品名称（快照，创建时固化）" />
      </el-form-item>
      <el-form-item label="产品编号（快照，创建时固化）" prop="productCode">
        <el-input v-model="formData.productCode" placeholder="请输入产品编号（快照，创建时固化）" />
      </el-form-item>
      <el-form-item label="工艺路线ID（快照来源，可为空）" prop="routeId">
        <el-input v-model="formData.routeId" placeholder="请输入工艺路线ID（快照来源，可为空）" />
      </el-form-item>
      <el-form-item label="工单状态：0未开始 1执行中 2已结束 3已取消" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="计划数量" prop="planQty">
        <el-input v-model="formData.planQty" placeholder="请输入计划数量" />
      </el-form-item>
      <el-form-item label="累计良品数（报工汇总）" prop="goodQty">
        <el-input v-model="formData.goodQty" placeholder="请输入累计良品数（报工汇总）" />
      </el-form-item>
      <el-form-item label="累计不良品数（报工汇总）" prop="defectQty">
        <el-input v-model="formData.defectQty" placeholder="请输入累计不良品数（报工汇总）" />
      </el-form-item>
      <el-form-item label="计划开始时间" prop="planStart">
        <el-date-picker
          v-model="formData.planStart"
          type="date"
          value-format="x"
          placeholder="选择计划开始时间"
        />
      </el-form-item>
      <el-form-item label="计划结束时间" prop="planEnd">
        <el-date-picker
          v-model="formData.planEnd"
          type="date"
          value-format="x"
          placeholder="选择计划结束时间"
        />
      </el-form-item>
      <el-form-item label="实际开始时间（点击"开始"时自动填充）" prop="actualStart">
        <el-date-picker
          v-model="formData.actualStart"
          type="date"
          value-format="x"
          placeholder="选择实际开始时间（点击"开始"时自动填充）"
        />
      </el-form-item>
      <el-form-item label="实际结束时间（点击"结束"时自动填充）" prop="actualEnd">
        <el-date-picker
          v-model="formData.actualEnd"
          type="date"
          value-format="x"
          placeholder="选择实际结束时间（点击"结束"时自动填充）"
        />
      </el-form-item>
      <el-form-item label="工单二维码图片OSS URL（异步生成）" prop="qrCodeUrl">
        <el-input v-model="formData.qrCodeUrl" placeholder="请输入工单二维码图片OSS URL（异步生成）" />
      </el-form-item>
      <el-form-item label="自定义字段 JSON Map<String,Object>" prop="customFields">
        <el-input v-model="formData.customFields" placeholder="请输入自定义字段 JSON Map<String,Object>" />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { WorkOrderApi, WorkOrderVO } from '@/api/mes/workorder'

/** 生产工单 表单 */
defineOptions({ name: 'WorkOrderForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  orderNo: undefined,
  productId: undefined,
  productName: undefined,
  productCode: undefined,
  routeId: undefined,
  status: undefined,
  planQty: undefined,
  goodQty: undefined,
  defectQty: undefined,
  planStart: undefined,
  planEnd: undefined,
  actualStart: undefined,
  actualEnd: undefined,
  qrCodeUrl: undefined,
  customFields: undefined,
  remark: undefined
})
const formRules = reactive({
  orderNo: [{ required: true, message: '工单编号（租户内唯一）不能为空', trigger: 'blur' }],
  productId: [{ required: true, message: '产品ID不能为空', trigger: 'blur' }],
  productName: [{ required: true, message: '产品名称（快照，创建时固化）不能为空', trigger: 'blur' }],
  productCode: [{ required: true, message: '产品编号（快照，创建时固化）不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '工单状态：0未开始 1执行中 2已结束 3已取消不能为空', trigger: 'blur' }],
  planQty: [{ required: true, message: '计划数量不能为空', trigger: 'blur' }],
  goodQty: [{ required: true, message: '累计良品数（报工汇总）不能为空', trigger: 'blur' }],
  defectQty: [{ required: true, message: '累计不良品数（报工汇总）不能为空', trigger: 'blur' }]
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
      formData.value = await WorkOrderApi.getWorkOrder(id)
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
    const data = formData.value as unknown as WorkOrderVO
    if (formType.value === 'create') {
      await WorkOrderApi.createWorkOrder(data)
      message.success(t('common.createSuccess'))
    } else {
      await WorkOrderApi.updateWorkOrder(data)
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
    orderNo: undefined,
    productId: undefined,
    productName: undefined,
    productCode: undefined,
    routeId: undefined,
    status: undefined,
    planQty: undefined,
    goodQty: undefined,
    defectQty: undefined,
    planStart: undefined,
    planEnd: undefined,
    actualStart: undefined,
    actualEnd: undefined,
    qrCodeUrl: undefined,
    customFields: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>