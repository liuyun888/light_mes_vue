<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="状态：0草稿 1执行中" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="取数维度 JSON Array&lt;String&gt;，如 [\"product\",\"procedure\",\"user\"]" prop="dimensions">
        <el-input v-model="formData.dimensions" placeholder="请输入取数维度 JSON Array<String>，如 [\"product\",\"procedure\",\"user\"]" />
      </el-form-item>
      <el-form-item
        label="优先级组合 JSON Array&lt;Array&lt;String&gt;&gt;，如 [[\"product\",\"procedure\"],[\"procedure\"]]"
        prop="priority"
      >
        <el-input
          v-model="formData.priority"
          placeholder="请输入优先级组合 JSON Array<Array<String>>，如 [[\"product\",\"procedure\"],[\"procedure\"]]"
        />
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
import { WageRuleApi, WageRuleVO } from '@/api/mes/wagerule'

/** 绩效工资匹配规则 表单 */
defineOptions({ name: 'WageRuleForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  status: undefined,
  dimensions: undefined,
  priority: undefined,
  remark: undefined
})
const formRules = reactive({
  status: [{ required: true, message: '状态：0草稿 1执行中不能为空', trigger: 'blur' }],
  dimensions: [{ required: true, message: '取数维度 JSON Array<String>，如 ["product","procedure","user"]不能为空', trigger: 'blur' }],
  priority: [{ required: true, message: '优先级组合 JSON Array<Array<String>>，如 [["product","procedure"],["procedure"]]不能为空', trigger: 'blur' }]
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
      formData.value = await WageRuleApi.getWageRule(id)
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
    const data = formData.value as unknown as WageRuleVO
    if (formType.value === 'create') {
      await WageRuleApi.createWageRule(data)
      message.success(t('common.createSuccess'))
    } else {
      await WageRuleApi.updateWageRule(data)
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
    status: undefined,
    dimensions: undefined,
    priority: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>