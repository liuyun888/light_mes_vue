<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="规则名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入规则名称" />
      </el-form-item>
      <el-form-item label="状态：0停用 1启用" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="校验表达式（支持变量：${good_qty}/${defect_qty}/${plan_qty}等）" prop="ruleExpr">
        <el-input v-model="formData.ruleExpr" placeholder="请输入校验表达式（支持变量：${good_qty}/${defect_qty}/${plan_qty}等）" />
      </el-form-item>
      <el-form-item label="校验不通过时的错误提示" prop="errorMsg">
        <el-input v-model="formData.errorMsg" placeholder="请输入校验不通过时的错误提示" />
      </el-form-item>
      <el-form-item label="排序（数字小优先执行）" prop="sort">
        <el-input v-model="formData.sort" placeholder="请输入排序（数字小优先执行）" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { RecordValidateRuleApi, RecordValidateRuleVO } from '@/api/mes/recordvalidaterule'

/** 报工表单提交校验规则 表单 */
defineOptions({ name: 'RecordValidateRuleForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  name: undefined,
  status: undefined,
  ruleExpr: undefined,
  errorMsg: undefined,
  sort: undefined
})
const formRules = reactive({
  name: [{ required: true, message: '规则名称不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态：0停用 1启用不能为空', trigger: 'blur' }],
  ruleExpr: [{ required: true, message: '校验表达式（支持变量：${good_qty}/${defect_qty}/${plan_qty}等）不能为空', trigger: 'blur' }],
  errorMsg: [{ required: true, message: '校验不通过时的错误提示不能为空', trigger: 'blur' }],
  sort: [{ required: true, message: '排序（数字小优先执行）不能为空', trigger: 'blur' }]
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
      formData.value = await RecordValidateRuleApi.getRecordValidateRule(id)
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
    const data = formData.value as unknown as RecordValidateRuleVO
    if (formType.value === 'create') {
      await RecordValidateRuleApi.createRecordValidateRule(data)
      message.success(t('common.createSuccess'))
    } else {
      await RecordValidateRuleApi.updateRecordValidateRule(data)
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
    status: undefined,
    ruleExpr: undefined,
    errorMsg: undefined,
    sort: undefined
  }
  formRef.value?.resetFields()
}
</script>