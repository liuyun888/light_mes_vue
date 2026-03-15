<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="任务ID，关联 mes_task.id" prop="taskId">
        <el-input v-model="formData.taskId" placeholder="请输入任务ID，关联 mes_task.id" />
      </el-form-item>
      <el-form-item label="工单ID（冗余，加速查询）" prop="workOrderId">
        <el-input v-model="formData.workOrderId" placeholder="请输入工单ID（冗余，加速查询）" />
      </el-form-item>
      <el-form-item label="工序ID（冗余）" prop="procedureId">
        <el-input v-model="formData.procedureId" placeholder="请输入工序ID（冗余）" />
      </el-form-item>
      <el-form-item label="工序名称（快照）" prop="procedureName">
        <el-input v-model="formData.procedureName" placeholder="请输入工序名称（快照）" />
      </el-form-item>
      <el-form-item label="报工人用户ID" prop="userId">
        <el-input v-model="formData.userId" placeholder="请输入报工人用户ID" />
      </el-form-item>
      <el-form-item label="报工人姓名（快照）" prop="userName">
        <el-input v-model="formData.userName" placeholder="请输入报工人姓名（快照）" />
      </el-form-item>
      <el-form-item label="计价方式：1计件 2计时 3混合" prop="pricingType">
        <el-select v-model="formData.pricingType" placeholder="请选择计价方式：1计件 2计时 3混合">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="原始报工数（工人填写，配比换算前）" prop="reportQty">
        <el-input v-model="formData.reportQty" placeholder="请输入原始报工数（工人填写，配比换算前）" />
      </el-form-item>
      <el-form-item label="良品数（= report_qty × report_ratio）" prop="goodQty">
        <el-input v-model="formData.goodQty" placeholder="请输入良品数（= report_qty × report_ratio）" />
      </el-form-item>
      <el-form-item label="不良品数" prop="defectQty">
        <el-input v-model="formData.defectQty" placeholder="请输入不良品数" />
      </el-form-item>
      <el-form-item label="不良品明细 JSON Array<{itemId,itemName,qty}>" prop="defectDetail">
        <el-input v-model="formData.defectDetail" placeholder="请输入不良品明细 JSON Array<{itemId,itemName,qty}>" />
      </el-form-item>
      <el-form-item label="报工开始时间（计时工序必填）" prop="startTime">
        <el-date-picker
          v-model="formData.startTime"
          type="date"
          value-format="x"
          placeholder="选择报工开始时间（计时工序必填）"
        />
      </el-form-item>
      <el-form-item label="报工结束时间（计时工序必填）" prop="endTime">
        <el-date-picker
          v-model="formData.endTime"
          type="date"
          value-format="x"
          placeholder="选择报工结束时间（计时工序必填）"
        />
      </el-form-item>
      <el-form-item label="实际工作时长（分钟，由开始/结束时间自动计算）" prop="workMinutes">
        <el-input v-model="formData.workMinutes" placeholder="请输入实际工作时长（分钟，由开始/结束时间自动计算）" />
      </el-form-item>
      <el-form-item label="计算所得工资（元）" prop="wageAmount">
        <el-input v-model="formData.wageAmount" placeholder="请输入计算所得工资（元）" />
      </el-form-item>
      <el-form-item label="报工照片OSS URL列表 JSON Array<String>（最多10张）" prop="photos">
        <el-input v-model="formData.photos" placeholder="请输入报工照片OSS URL列表 JSON Array<String>（最多10张）" />
      </el-form-item>
      <el-form-item label="采集数据 JSON Map<String,Object>（工序配置的采集字段值）" prop="collectData">
        <el-input v-model="formData.collectData" placeholder="请输入采集数据 JSON Map<String,Object>（工序配置的采集字段值）" />
      </el-form-item>
      <el-form-item label="自定义字段 JSON Map<String,Object>" prop="customFields">
        <el-input v-model="formData.customFields" placeholder="请输入自定义字段 JSON Map<String,Object>" />
      </el-form-item>
      <el-form-item label="审批状态：0待审批 1已通过 2已驳回" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="审批人用户ID" prop="approveUserId">
        <el-input v-model="formData.approveUserId" placeholder="请输入审批人用户ID" />
      </el-form-item>
      <el-form-item label="审批时间" prop="approveTime">
        <el-date-picker
          v-model="formData.approveTime"
          type="date"
          value-format="x"
          placeholder="选择审批时间"
        />
      </el-form-item>
      <el-form-item label="审批备注（驳回原因）" prop="approveRemark">
        <el-input v-model="formData.approveRemark" placeholder="请输入审批备注（驳回原因）" />
      </el-form-item>
      <el-form-item label="报工备注" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入报工备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { RecordApi, RecordVO } from '@/api/mes/record'

/** 报工记录 表单 */
defineOptions({ name: 'RecordForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  taskId: undefined,
  workOrderId: undefined,
  procedureId: undefined,
  procedureName: undefined,
  userId: undefined,
  userName: undefined,
  pricingType: undefined,
  reportQty: undefined,
  goodQty: undefined,
  defectQty: undefined,
  defectDetail: undefined,
  startTime: undefined,
  endTime: undefined,
  workMinutes: undefined,
  wageAmount: undefined,
  photos: undefined,
  collectData: undefined,
  customFields: undefined,
  status: undefined,
  approveUserId: undefined,
  approveTime: undefined,
  approveRemark: undefined,
  remark: undefined
})
const formRules = reactive({
  taskId: [{ required: true, message: '任务ID，关联 mes_task.id不能为空', trigger: 'blur' }],
  workOrderId: [{ required: true, message: '工单ID（冗余，加速查询）不能为空', trigger: 'blur' }],
  procedureId: [{ required: true, message: '工序ID（冗余）不能为空', trigger: 'blur' }],
  procedureName: [{ required: true, message: '工序名称（快照）不能为空', trigger: 'blur' }],
  userId: [{ required: true, message: '报工人用户ID不能为空', trigger: 'blur' }],
  userName: [{ required: true, message: '报工人姓名（快照）不能为空', trigger: 'blur' }],
  pricingType: [{ required: true, message: '计价方式：1计件 2计时 3混合不能为空', trigger: 'change' }],
  reportQty: [{ required: true, message: '原始报工数（工人填写，配比换算前）不能为空', trigger: 'blur' }],
  goodQty: [{ required: true, message: '良品数（= report_qty × report_ratio）不能为空', trigger: 'blur' }],
  defectQty: [{ required: true, message: '不良品数不能为空', trigger: 'blur' }],
  wageAmount: [{ required: true, message: '计算所得工资（元）不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '审批状态：0待审批 1已通过 2已驳回不能为空', trigger: 'blur' }]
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
      formData.value = await RecordApi.getRecord(id)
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
    const data = formData.value as unknown as RecordVO
    if (formType.value === 'create') {
      await RecordApi.createRecord(data)
      message.success(t('common.createSuccess'))
    } else {
      await RecordApi.updateRecord(data)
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
    taskId: undefined,
    workOrderId: undefined,
    procedureId: undefined,
    procedureName: undefined,
    userId: undefined,
    userName: undefined,
    pricingType: undefined,
    reportQty: undefined,
    goodQty: undefined,
    defectQty: undefined,
    defectDetail: undefined,
    startTime: undefined,
    endTime: undefined,
    workMinutes: undefined,
    wageAmount: undefined,
    photos: undefined,
    collectData: undefined,
    customFields: undefined,
    status: undefined,
    approveUserId: undefined,
    approveTime: undefined,
    approveRemark: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>