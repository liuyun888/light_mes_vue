<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="工序名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入工序名称" />
      </el-form-item>
      <el-form-item label="计价方式：1计件 2计时 3混合" prop="pricingType">
        <el-select v-model="formData.pricingType" placeholder="请选择计价方式：1计件 2计时 3混合">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="报工数配比，默认1.00，如0.5表示报工2个等于良品1个" prop="reportRatio">
        <el-input v-model="formData.reportRatio" placeholder="请输入报工数配比，默认1.00，如0.5表示报工2个等于良品1个" />
      </el-form-item>
      <el-form-item label="报工权限用户ID列表 JSON Array<Long>" prop="allowedUsers">
        <el-input v-model="formData.allowedUsers" placeholder="请输入报工权限用户ID列表 JSON Array<Long>" />
      </el-form-item>
      <el-form-item label="关联不良品项ID列表 JSON Array<Long>" prop="defectItemIds">
        <el-input v-model="formData.defectItemIds" placeholder="请输入关联不良品项ID列表 JSON Array<Long>" />
      </el-form-item>
      <el-form-item label="采集数据字段配置 JSON Array<CollectFieldVO>" prop="collectFields">
        <el-input v-model="formData.collectFields" placeholder="请输入采集数据字段配置 JSON Array<CollectFieldVO>" />
      </el-form-item>
      <el-form-item label="作业指导书，HTML富文本内容" prop="guideContent">
        <Editor v-model="formData.guideContent" height="150px" />
      </el-form-item>
      <el-form-item label="作业指导图片URL列表 JSON Array<String>" prop="guideImages">
        <el-input v-model="formData.guideImages" placeholder="请输入作业指导图片URL列表 JSON Array<String>" />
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
import { ProcedureApi, ProcedureVO } from '@/api/mes/procedure'

/** 工序定义 表单 */
defineOptions({ name: 'ProcedureForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  name: undefined,
  pricingType: undefined,
  reportRatio: undefined,
  allowedUsers: undefined,
  defectItemIds: undefined,
  collectFields: undefined,
  guideContent: undefined,
  guideImages: undefined,
  remark: undefined
})
const formRules = reactive({
  name: [{ required: true, message: '工序名称不能为空', trigger: 'blur' }],
  pricingType: [{ required: true, message: '计价方式：1计件 2计时 3混合不能为空', trigger: 'change' }],
  reportRatio: [{ required: true, message: '报工数配比，默认1.00，如0.5表示报工2个等于良品1个不能为空', trigger: 'blur' }]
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
      formData.value = await ProcedureApi.getProcedure(id)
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
    const data = formData.value as unknown as ProcedureVO
    if (formType.value === 'create') {
      await ProcedureApi.createProcedure(data)
      message.success(t('common.createSuccess'))
    } else {
      await ProcedureApi.updateProcedure(data)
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
    name: undefined,
    pricingType: undefined,
    reportRatio: undefined,
    allowedUsers: undefined,
    defectItemIds: undefined,
    collectFields: undefined,
    guideContent: undefined,
    guideImages: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>