<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="业务类型：work_order / inbound / outbound / product等" prop="bizType">
        <el-select v-model="formData.bizType" placeholder="请选择业务类型：work_order / inbound / outbound / product等">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="编号前缀，如 WO / IN / OUT" prop="prefix">
        <el-input v-model="formData.prefix" placeholder="请输入编号前缀，如 WO / IN / OUT" />
      </el-form-item>
      <el-form-item label="是否包含日期：0否 1是" prop="hasDate">
        <el-radio-group v-model="formData.hasDate">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="日期格式，如 yyyyMMdd / yyyyMM" prop="dateFormat">
        <el-input v-model="formData.dateFormat" placeholder="请输入日期格式，如 yyyyMMdd / yyyyMM" />
      </el-form-item>
      <el-form-item label="流水号长度（4位=0001-9999）" prop="seqLength">
        <el-input v-model="formData.seqLength" placeholder="请输入流水号长度（4位=0001-9999）" />
      </el-form-item>
      <el-form-item label="流水号重置周期：daily（每日）/ monthly（每月）/ never（永不）" prop="seqReset">
        <el-input v-model="formData.seqReset" placeholder="请输入流水号重置周期：daily（每日）/ monthly（每月）/ never（永不）" />
      </el-form-item>
      <el-form-item label="预览示例（展示用，系统自动计算填充）" prop="preview">
        <el-input v-model="formData.preview" placeholder="请输入预览示例（展示用，系统自动计算填充）" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { NoRuleApi, NoRuleVO } from '@/api/mes/norule'

/** 编号规则配置 表单 */
defineOptions({ name: 'NoRuleForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  bizType: undefined,
  prefix: undefined,
  hasDate: undefined,
  dateFormat: undefined,
  seqLength: undefined,
  seqReset: undefined,
  preview: undefined
})
const formRules = reactive({
  bizType: [{ required: true, message: '业务类型：work_order / inbound / outbound / product等不能为空', trigger: 'change' }],
  hasDate: [{ required: true, message: '是否包含日期：0否 1是不能为空', trigger: 'blur' }],
  seqLength: [{ required: true, message: '流水号长度（4位=0001-9999）不能为空', trigger: 'blur' }]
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
      formData.value = await NoRuleApi.getNoRule(id)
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
    const data = formData.value as unknown as NoRuleVO
    if (formType.value === 'create') {
      await NoRuleApi.createNoRule(data)
      message.success(t('common.createSuccess'))
    } else {
      await NoRuleApi.updateNoRule(data)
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
    prefix: undefined,
    hasDate: undefined,
    dateFormat: undefined,
    seqLength: undefined,
    seqReset: undefined,
    preview: undefined
  }
  formRef.value?.resetFields()
}
</script>