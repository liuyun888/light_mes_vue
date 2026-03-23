<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="640px">
    <el-form ref="formRef" :model="formData" :rules="formRules" label-width="120px" v-loading="formLoading">
      <template v-if="formType === 'update' && detailMeta.workOrderNo">
        <el-form-item label="工单号">
          <el-input v-model="detailMeta.workOrderNo" disabled />
        </el-form-item>
        <el-form-item label="工序">
          <el-input v-model="detailMeta.procedureName" disabled />
        </el-form-item>
      </template>
      <el-form-item label="任务ID" prop="taskId">
        <el-input-number v-model="formData.taskId" :min="1" :controls="false" class="!w-100%" :disabled="formType === 'update'" />
      </el-form-item>
      <el-form-item label="报工人" prop="userId">
        <el-select v-model="formData.userId" filterable placeholder="选择用户" class="!w-100%">
          <el-option
            v-for="u in userOptions"
            :key="u.id"
            :label="u.nickname + ' (' + u.id + ')'"
            :value="u.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="良品(原始)" prop="goodQty">
        <el-input-number v-model="formData.goodQty" :min="0" :precision="4" class="!w-100%" />
        <span class="text-12px text-gray-500 ml-8px">配比换算由服务端完成</span>
      </el-form-item>
      <el-form-item label="不良品数" prop="defectQty">
        <el-input-number v-model="formData.defectQty" :min="0" :precision="4" class="!w-100%" />
      </el-form-item>
      <el-form-item label="开始时间" prop="startTime">
        <el-date-picker
          v-model="formData.startTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          class="!w-100%"
          placeholder="计时/混合可填"
        />
      </el-form-item>
      <el-form-item label="结束时间" prop="endTime">
        <el-date-picker
          v-model="formData.endTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          class="!w-100%"
        />
      </el-form-item>
      <el-form-item label="工资预览">
        <el-button @click="previewWage" :loading="previewLoading">计算预览</el-button>
        <span v-if="wagePreview != null" class="ml-12px text-primary">约 {{ wagePreview }} 元</span>
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="2" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取 消</el-button>
      <el-button type="primary" :disabled="formLoading" @click="submitForm">确 定</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { RecordApi, RecordSaveVO } from '@/api/mes/record'
import * as UserApi from '@/api/system/user'

defineOptions({ name: 'RecordForm' })

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref<'create' | 'update'>('create')
const userOptions = ref<UserApi.UserVO[]>([])
const previewLoading = ref(false)
const wagePreview = ref<number | null>(null)

const detailMeta = reactive({
  workOrderNo: '',
  procedureName: ''
})

const formData = ref<RecordSaveVO & { id?: number }>({
  id: undefined,
  taskId: undefined as unknown as number,
  userId: undefined as unknown as number,
  goodQty: undefined,
  defectQty: 0,
  startTime: undefined,
  endTime: undefined,
  remark: undefined
})

const formRules = reactive({
  taskId: [{ required: true, message: '任务ID不能为空', trigger: 'blur' }],
  userId: [{ required: true, message: '报工人不能为空', trigger: 'change' }]
})

const formRef = ref()

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = type === 'create' ? '新增报工' : '编辑报工'
  formType.value = type === 'create' ? 'create' : 'update'
  wagePreview.value = null
  detailMeta.workOrderNo = ''
  detailMeta.procedureName = ''
  resetForm()
  userOptions.value = await UserApi.getSimpleUserList()
  if (id) {
    formLoading.value = true
    try {
      const d: any = await RecordApi.getRecordDetail(id)
      formData.value = {
        id,
        taskId: d.taskId,
        userId: d.userId,
        goodQty: d.reportQty,
        defectQty: d.defectQty ?? 0,
        startTime: d.startTime,
        endTime: d.endTime,
        remark: d.remark
      }
      detailMeta.workOrderNo = d.workOrderNo || ''
      detailMeta.procedureName = d.procedureName || ''
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open })

const emit = defineEmits(['success'])

const previewWage = async () => {
  if (!formData.value.taskId || !formData.value.userId) {
    message.warning('请先填写任务ID与报工人')
    return
  }
  previewLoading.value = true
  try {
    const w = await RecordApi.wagePreview({
      taskId: formData.value.taskId,
      userId: formData.value.userId,
      goodQty: formData.value.goodQty,
      defectQty: formData.value.defectQty,
      startTime: formData.value.startTime,
      endTime: formData.value.endTime
    } as RecordSaveVO)
    wagePreview.value = typeof w === 'number' ? w : Number(w)
  } finally {
    previewLoading.value = false
  }
}

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const payload: RecordSaveVO = {
      taskId: formData.value.taskId,
      userId: formData.value.userId,
      goodQty: formData.value.goodQty,
      defectQty: formData.value.defectQty ?? 0,
      startTime: formData.value.startTime,
      endTime: formData.value.endTime,
      remark: formData.value.remark
    }
    if (formType.value === 'create') {
      await RecordApi.createRecord(payload)
      message.success(t('common.createSuccess'))
    } else {
      await RecordApi.updateRecord({ ...payload, id: formData.value.id })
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
    taskId: undefined as unknown as number,
    userId: undefined as unknown as number,
    goodQty: undefined,
    defectQty: 0,
    startTime: undefined,
    endTime: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>
