<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="事件规则名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入事件规则名称" />
      </el-form-item>
      <el-form-item label="状态：0停用 1启用" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="触发表单类型：task / record" prop="triggerForm">
        <el-input v-model="formData.triggerForm" placeholder="请输入触发表单类型：task / record" />
      </el-form-item>
      <el-form-item label="触发条件 JSON Array，如：[{field,op,value}]" prop="triggerCondition">
        <el-input v-model="formData.triggerCondition" placeholder="请输入触发条件 JSON Array，如：[{field,op,value}]" />
      </el-form-item>
      <el-form-item label="执行表单类型：task / work_order" prop="execForm">
        <el-input v-model="formData.execForm" placeholder="请输入执行表单类型：task / work_order" />
      </el-form-item>
      <el-form-item label="执行动作：start_task / finish_task / finish_work_order" prop="execAction">
        <el-input v-model="formData.execAction" placeholder="请输入执行动作：start_task / finish_task / finish_work_order" />
      </el-form-item>
      <el-form-item label="执行过滤：current_order / next_procedure" prop="execFilter">
        <el-input v-model="formData.execFilter" placeholder="请输入执行过滤：current_order / next_procedure" />
      </el-form-item>
      <el-form-item label="规则排序（数字小优先）" prop="sort">
        <el-input v-model="formData.sort" placeholder="请输入规则排序（数字小优先）" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { CustomEventApi, CustomEventVO } from '@/api/mes/customevent'

/** 自定义事件规则（自动化触发配置） 表单 */
defineOptions({ name: 'CustomEventForm' })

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
  triggerForm: undefined,
  triggerCondition: undefined,
  execForm: undefined,
  execAction: undefined,
  execFilter: undefined,
  sort: undefined
})
const formRules = reactive({
  name: [{ required: true, message: '事件规则名称不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态：0停用 1启用不能为空', trigger: 'blur' }],
  triggerForm: [{ required: true, message: '触发表单类型：task / record不能为空', trigger: 'blur' }],
  triggerCondition: [{ required: true, message: '触发条件 JSON Array，如：[{field,op,value}]不能为空', trigger: 'blur' }],
  execForm: [{ required: true, message: '执行表单类型：task / work_order不能为空', trigger: 'blur' }],
  execAction: [{ required: true, message: '执行动作：start_task / finish_task / finish_work_order不能为空', trigger: 'blur' }],
  sort: [{ required: true, message: '规则排序（数字小优先）不能为空', trigger: 'blur' }]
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
      formData.value = await CustomEventApi.getCustomEvent(id)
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
    const data = formData.value as unknown as CustomEventVO
    if (formType.value === 'create') {
      await CustomEventApi.createCustomEvent(data)
      message.success(t('common.createSuccess'))
    } else {
      await CustomEventApi.updateCustomEvent(data)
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
    triggerForm: undefined,
    triggerCondition: undefined,
    execForm: undefined,
    execAction: undefined,
    execFilter: undefined,
    sort: undefined
  }
  formRef.value?.resetFields()
}
</script>