<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="工单ID，关联 mes_work_order.id" prop="workOrderId">
        <el-input v-model="formData.workOrderId" placeholder="请输入工单ID，关联 mes_work_order.id" />
      </el-form-item>
      <el-form-item label="工序ID，关联 mes_procedure.id" prop="procedureId">
        <el-input v-model="formData.procedureId" placeholder="请输入工序ID，关联 mes_procedure.id" />
      </el-form-item>
      <el-form-item label="工序名称（快照，创建时固化）" prop="procedureName">
        <el-input v-model="formData.procedureName" placeholder="请输入工序名称（快照，创建时固化）" />
      </el-form-item>
      <el-form-item label="工序顺序，从1开始" prop="seq">
        <el-input v-model="formData.seq" placeholder="请输入工序顺序，从1开始" />
      </el-form-item>
      <el-form-item label="任务状态：0未开始 1执行中 2已结束" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="计价方式（冗余自工序）：1计件 2计时 3混合" prop="pricingType">
        <el-select v-model="formData.pricingType" placeholder="请选择计价方式（冗余自工序）：1计件 2计时 3混合">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="计划数量（继承自工艺路线或工单）" prop="planQty">
        <el-input v-model="formData.planQty" placeholder="请输入计划数量（继承自工艺路线或工单）" />
      </el-form-item>
      <el-form-item label="累计良品数（报工汇总）" prop="goodQty">
        <el-input v-model="formData.goodQty" placeholder="请输入累计良品数（报工汇总）" />
      </el-form-item>
      <el-form-item label="累计不良品数（报工汇总）" prop="defectQty">
        <el-input v-model="formData.defectQty" placeholder="请输入累计不良品数（报工汇总）" />
      </el-form-item>
      <el-form-item label="报工数配比（继承自工序）" prop="reportRatio">
        <el-input v-model="formData.reportRatio" placeholder="请输入报工数配比（继承自工序）" />
      </el-form-item>
      <el-form-item label="分配人员ID列表 JSON Array<Long>" prop="assigneeIds">
        <el-input v-model="formData.assigneeIds" placeholder="请输入分配人员ID列表 JSON Array<Long>" />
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
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { TaskApi, TaskVO } from '@/api/mes/task'

/** 工序任务（工单下每道工序对应一条记录） 表单 */
defineOptions({ name: 'TaskForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  workOrderId: undefined,
  procedureId: undefined,
  procedureName: undefined,
  seq: undefined,
  status: undefined,
  pricingType: undefined,
  planQty: undefined,
  goodQty: undefined,
  defectQty: undefined,
  reportRatio: undefined,
  assigneeIds: undefined,
  planStart: undefined,
  planEnd: undefined
})
const formRules = reactive({
  workOrderId: [{ required: true, message: '工单ID，关联 mes_work_order.id不能为空', trigger: 'blur' }],
  procedureId: [{ required: true, message: '工序ID，关联 mes_procedure.id不能为空', trigger: 'blur' }],
  procedureName: [{ required: true, message: '工序名称（快照，创建时固化）不能为空', trigger: 'blur' }],
  seq: [{ required: true, message: '工序顺序，从1开始不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '任务状态：0未开始 1执行中 2已结束不能为空', trigger: 'blur' }],
  pricingType: [{ required: true, message: '计价方式（冗余自工序）：1计件 2计时 3混合不能为空', trigger: 'change' }],
  goodQty: [{ required: true, message: '累计良品数（报工汇总）不能为空', trigger: 'blur' }],
  defectQty: [{ required: true, message: '累计不良品数（报工汇总）不能为空', trigger: 'blur' }],
  reportRatio: [{ required: true, message: '报工数配比（继承自工序）不能为空', trigger: 'blur' }]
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
      formData.value = await TaskApi.getTask(id)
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
    const data = formData.value as unknown as TaskVO
    if (formType.value === 'create') {
      await TaskApi.createTask(data)
      message.success(t('common.createSuccess'))
    } else {
      await TaskApi.updateTask(data)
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
    workOrderId: undefined,
    procedureId: undefined,
    procedureName: undefined,
    seq: undefined,
    status: undefined,
    pricingType: undefined,
    planQty: undefined,
    goodQty: undefined,
    defectQty: undefined,
    reportRatio: undefined,
    assigneeIds: undefined,
    planStart: undefined,
    planEnd: undefined
  }
  formRef.value?.resetFields()
}
</script>