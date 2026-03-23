<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="业务类型" prop="bizType">
        <el-select v-model="formData.bizType" placeholder="请选择业务类型">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="字段Key" prop="fieldKey">
        <el-input v-model="formData.fieldKey" placeholder="请输入字段Key" />
      </el-form-item>
      <el-form-item label="字段显示名称" prop="fieldName">
        <el-input v-model="formData.fieldName" placeholder="请输入字段显示名称" />
      </el-form-item>
      <el-form-item label="字段类型" prop="fieldType">
        <el-select v-model="formData.fieldType" placeholder="请选择字段类型">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="是否必填" prop="required">
        <el-radio-group v-model="formData.required">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="选项列表" prop="options">
        <el-input v-model="formData.options" placeholder="请输入选项列表" />
      </el-form-item>
      <el-form-item label="公式表达式" prop="formula">
        <el-input v-model="formData.formula" placeholder="请输入公式表达式" />
      </el-form-item>
      <el-form-item label="关联对象业务类型" prop="refBizType">
        <el-select v-model="formData.refBizType" placeholder="请选择关联对象业务类型">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="关联属性字段Key" prop="refField">
        <el-input v-model="formData.refField" placeholder="请输入关联属性字段Key" />
      </el-form-item>
      <el-form-item label="显示排序" prop="sort">
        <el-input v-model="formData.sort" placeholder="请输入显示排序" />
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
import { CustomFieldApi, CustomFieldVO } from '@/api/mes/customfield'

/** 自定义字段配置（各模块扩展字段定义） 表单 */
defineOptions({ name: 'CustomFieldForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  bizType: undefined,
  fieldKey: undefined,
  fieldName: undefined,
  fieldType: undefined,
  required: undefined,
  options: undefined,
  formula: undefined,
  refBizType: undefined,
  refField: undefined,
  sort: undefined,
  remark: undefined
})
const formRules = reactive({
  bizType: [{ required: true, message: '业务类型不能为空', trigger: 'change' }],
  fieldKey: [{ required: true, message: '字段Key不能为空', trigger: 'blur' }],
  fieldName: [{ required: true, message: '字段显示名称不能为空', trigger: 'blur' }],
  fieldType: [{ required: true, message: '字段类型不能为空', trigger: 'change' }],
  required: [{ required: true, message: '是否必填不能为空', trigger: 'blur' }],
  sort: [{ required: true, message: '显示排序不能为空', trigger: 'blur' }]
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
      formData.value = await CustomFieldApi.getCustomField(id)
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
    const data = formData.value as unknown as CustomFieldVO
    if (formType.value === 'create') {
      await CustomFieldApi.createCustomField(data)
      message.success(t('common.createSuccess'))
    } else {
      await CustomFieldApi.updateCustomField(data)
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
    bizType: undefined,
    fieldKey: undefined,
    fieldName: undefined,
    fieldType: undefined,
    required: undefined,
    options: undefined,
    formula: undefined,
    refBizType: undefined,
    refField: undefined,
    sort: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>