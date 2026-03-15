<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="工艺路线ID，关联 mes_route.id" prop="routeId">
        <el-input v-model="formData.routeId" placeholder="请输入工艺路线ID，关联 mes_route.id" />
      </el-form-item>
      <el-form-item label="工序ID，关联 mes_procedure.id" prop="procedureId">
        <el-input v-model="formData.procedureId" placeholder="请输入工序ID，关联 mes_procedure.id" />
      </el-form-item>
      <el-form-item label="工序顺序，从1开始" prop="seq">
        <el-input v-model="formData.seq" placeholder="请输入工序顺序，从1开始" />
      </el-form-item>
      <el-form-item label="该工序计划数（覆盖工单默认值，可为空）" prop="planQty">
        <el-input v-model="formData.planQty" placeholder="请输入该工序计划数（覆盖工单默认值，可为空）" />
      </el-form-item>
      <el-form-item label="报工数配比（冗余自工序，可被工单任务覆盖）" prop="reportRatio">
        <el-input v-model="formData.reportRatio" placeholder="请输入报工数配比（冗余自工序，可被工单任务覆盖）" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { RouteProcedureApi, RouteProcedureVO } from '@/api/mes/routeprocedure'

/** 工艺路线-工序关联（有序） 表单 */
defineOptions({ name: 'RouteProcedureForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  routeId: undefined,
  procedureId: undefined,
  seq: undefined,
  planQty: undefined,
  reportRatio: undefined
})
const formRules = reactive({
  routeId: [{ required: true, message: '工艺路线ID，关联 mes_route.id不能为空', trigger: 'blur' }],
  procedureId: [{ required: true, message: '工序ID，关联 mes_procedure.id不能为空', trigger: 'blur' }],
  seq: [{ required: true, message: '工序顺序，从1开始不能为空', trigger: 'blur' }],
  reportRatio: [{ required: true, message: '报工数配比（冗余自工序，可被工单任务覆盖）不能为空', trigger: 'blur' }]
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
      formData.value = await RouteProcedureApi.getRouteProcedure(id)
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
    const data = formData.value as unknown as RouteProcedureVO
    if (formType.value === 'create') {
      await RouteProcedureApi.createRouteProcedure(data)
      message.success(t('common.createSuccess'))
    } else {
      await RouteProcedureApi.updateRouteProcedure(data)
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
    routeId: undefined,
    procedureId: undefined,
    seq: undefined,
    planQty: undefined,
    reportRatio: undefined
  }
  formRef.value?.resetFields()
}
</script>