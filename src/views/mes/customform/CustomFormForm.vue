<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="表单类型：1销售订单 2生产计划 3装配工单" prop="formType">
        <el-select v-model="formData.formType" placeholder="请选择表单类型：1销售订单 2生产计划 3装配工单">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="单据编号（租户内唯一）" prop="formNo">
        <el-input v-model="formData.formNo" placeholder="请输入单据编号（租户内唯一）" />
      </el-form-item>
      <el-form-item label="状态：0草稿 1已提交" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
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
import { CustomFormApi, CustomFormVO } from '@/api/mes/customform'

/** 自定义表单单据（批量工单来源） 表单 */
defineOptions({ name: 'CustomFormForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  formType: undefined,
  formNo: undefined,
  status: undefined,
  remark: undefined
})
const formRules = reactive({
  formType: [{ required: true, message: '表单类型：1销售订单 2生产计划 3装配工单不能为空', trigger: 'change' }],
  formNo: [{ required: true, message: '单据编号（租户内唯一）不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态：0草稿 1已提交不能为空', trigger: 'blur' }]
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
      formData.value = await CustomFormApi.getCustomForm(id)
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
    const data = formData.value as unknown as CustomFormVO
    if (formType.value === 'create') {
      await CustomFormApi.createCustomForm(data)
      message.success(t('common.createSuccess'))
    } else {
      await CustomFormApi.updateCustomForm(data)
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
    formType: undefined,
    formNo: undefined,
    status: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>