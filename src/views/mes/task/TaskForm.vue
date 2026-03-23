<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="560px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" v-loading="formLoading">
      <el-form-item label="工单号">
        <el-input v-model="formData.workOrderNo" disabled />
      </el-form-item>
      <el-form-item label="产品">
        <el-input v-model="formData.productName" disabled />
      </el-form-item>
      <el-form-item label="工序">
        <el-input v-model="formData.procedureName" disabled />
      </el-form-item>
      <el-form-item label="顺序">
        <el-input v-model="formData.seq" disabled />
      </el-form-item>
      <el-form-item label="状态">
        <el-input v-model="formData.statusName" disabled />
      </el-form-item>
      <el-form-item label="报工数配比" prop="reportRatio">
        <el-input-number v-model="formData.reportRatio" :min="0.0001" :step="0.1" :precision="4" class="!w-100%" />
      </el-form-item>
      <el-form-item label="计划数量" prop="planQty">
        <el-input-number v-model="formData.planQty" :min="0.0001" :step="1" :precision="4" class="!w-100%" />
      </el-form-item>
      <el-form-item label="计划开始" prop="planStart">
        <el-date-picker
          v-model="formData.planStart"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="选择时间"
          class="!w-100%"
        />
      </el-form-item>
      <el-form-item label="计划结束" prop="planEnd">
        <el-date-picker
          v-model="formData.planEnd"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          placeholder="选择时间"
          class="!w-100%"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" :disabled="formLoading" @click="submitForm">确 定</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { TaskApi, TaskVO } from '@/api/mes/task'

defineOptions({ name: 'TaskForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('编辑任务')
const formLoading = ref(false)
const formType = ref('update')

const formData = ref({
  id: undefined as number | undefined,
  workOrderNo: '',
  productName: '',
  procedureName: '',
  seq: undefined as number | undefined,
  statusName: '',
  reportRatio: undefined as number | undefined,
  planQty: undefined as number | undefined,
  planStart: undefined as string | undefined,
  planEnd: undefined as string | undefined
})

const formRules = reactive({
  reportRatio: [{ required: true, message: '不能为空', trigger: 'blur' }],
  planQty: [{ required: true, message: '不能为空', trigger: 'blur' }]
})

const formRef = ref()

const open = async (_type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = '编辑任务（配比/计划/时间）'
  formType.value = 'update'
  resetForm()
  if (id) {
    formLoading.value = true
    try {
      const detail = (await TaskApi.getTaskDetail(id)) as TaskVO
      formData.value = {
        id: detail.id,
        workOrderNo: detail.workOrderNo || '',
        productName: detail.productName || '',
        procedureName: detail.procedureName || '',
        seq: detail.seq,
        statusName: detail.statusName || String(detail.status ?? ''),
        reportRatio: detail.reportRatio as unknown as number,
        planQty: detail.planQty as unknown as number,
        planStart: detail.planStart as unknown as string,
        planEnd: detail.planEnd as unknown as string
      }
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    if (formType.value === 'update' && formData.value.id != null) {
      await TaskApi.updateTaskPartial({
        id: formData.value.id,
        reportRatio: formData.value.reportRatio,
        planQty: formData.value.planQty,
        planStart: formData.value.planStart,
        planEnd: formData.value.planEnd
      })
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

const resetForm = () => {
  formData.value = {
    id: undefined,
    workOrderNo: '',
    productName: '',
    procedureName: '',
    seq: undefined,
    statusName: '',
    reportRatio: undefined,
    planQty: undefined,
    planStart: undefined,
    planEnd: undefined
  }
  formRef.value?.resetFields()
}
</script>
