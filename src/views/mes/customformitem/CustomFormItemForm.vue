<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="表单单据ID，关联 mes_custom_form.id" prop="formId">
        <el-input v-model="formData.formId" placeholder="请输入表单单据ID，关联 mes_custom_form.id" />
      </el-form-item>
      <el-form-item label="产品ID" prop="productId">
        <el-input v-model="formData.productId" placeholder="请输入产品ID" />
      </el-form-item>
      <el-form-item label="产品名称（快照）" prop="productName">
        <el-input v-model="formData.productName" placeholder="请输入产品名称（快照）" />
      </el-form-item>
      <el-form-item label="计划数量" prop="planQty">
        <el-input v-model="formData.planQty" placeholder="请输入计划数量" />
      </el-form-item>
      <el-form-item label="生成的工单ID，关联 mes_work_order.id" prop="workOrderId">
        <el-input v-model="formData.workOrderId" placeholder="请输入生成的工单ID，关联 mes_work_order.id" />
      </el-form-item>
      <el-form-item label="工单自定义字段 JSON Map<String,Object>" prop="customFields">
        <el-input v-model="formData.customFields" placeholder="请输入工单自定义字段 JSON Map<String,Object>" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { CustomFormItemApi, CustomFormItemVO } from '@/api/mes/customformitem'

/** 自定义表单明细（每行对应一个工单） 表单 */
defineOptions({ name: 'CustomFormItemForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  formId: undefined,
  productId: undefined,
  productName: undefined,
  planQty: undefined,
  workOrderId: undefined,
  customFields: undefined
})
const formRules = reactive({
  formId: [{ required: true, message: '表单单据ID，关联 mes_custom_form.id不能为空', trigger: 'blur' }],
  productId: [{ required: true, message: '产品ID不能为空', trigger: 'blur' }],
  productName: [{ required: true, message: '产品名称（快照）不能为空', trigger: 'blur' }],
  planQty: [{ required: true, message: '计划数量不能为空', trigger: 'blur' }]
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
      formData.value = await CustomFormItemApi.getCustomFormItem(id)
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
    const data = formData.value as unknown as CustomFormItemVO
    if (formType.value === 'create') {
      await CustomFormItemApi.createCustomFormItem(data)
      message.success(t('common.createSuccess'))
    } else {
      await CustomFormItemApi.updateCustomFormItem(data)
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
    formId: undefined,
    productId: undefined,
    productName: undefined,
    planQty: undefined,
    workOrderId: undefined,
    customFields: undefined
  }
  formRef.value?.resetFields()
}
</script>