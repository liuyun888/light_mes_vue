<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="方案名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入方案名称" />
      </el-form-item>
      <el-form-item label="业务类型：1工单 2任务 3报工" prop="bizType">
        <el-select v-model="formData.bizType" placeholder="请选择业务类型：1工单 2任务 3报工">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="使用范围：1全部人 2指定生产人员" prop="scopeType">
        <el-select v-model="formData.scopeType" placeholder="请选择使用范围：1全部人 2指定生产人员">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="指定人员ID列表 JSON Array<Long>（scope_type=2时填写）" prop="scopeUserIds">
        <el-input v-model="formData.scopeUserIds" placeholder="请输入指定人员ID列表 JSON Array<Long>（scope_type=2时填写）" />
      </el-form-item>
      <el-form-item label="筛选条件 JSON Array<{field,op,value}>" prop="conditions">
        <el-input v-model="formData.conditions" placeholder="请输入筛选条件 JSON Array<{field,op,value}>" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { FilterSchemeApi, FilterSchemeVO } from '@/api/mes/filterscheme'

/** 筛选方案（APP端数据可见范围控制） 表单 */
defineOptions({ name: 'FilterSchemeForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  name: undefined,
  bizType: undefined,
  scopeType: undefined,
  scopeUserIds: undefined,
  conditions: undefined
})
const formRules = reactive({
  name: [{ required: true, message: '方案名称不能为空', trigger: 'blur' }],
  bizType: [{ required: true, message: '业务类型：1工单 2任务 3报工不能为空', trigger: 'change' }],
  scopeType: [{ required: true, message: '使用范围：1全部人 2指定生产人员不能为空', trigger: 'change' }],
  conditions: [{ required: true, message: '筛选条件 JSON Array<{field,op,value}>不能为空', trigger: 'blur' }]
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
      formData.value = await FilterSchemeApi.getFilterScheme(id)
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
    const data = formData.value as unknown as FilterSchemeVO
    if (formType.value === 'create') {
      await FilterSchemeApi.createFilterScheme(data)
      message.success(t('common.createSuccess'))
    } else {
      await FilterSchemeApi.updateFilterScheme(data)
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
    bizType: undefined,
    scopeType: undefined,
    scopeUserIds: undefined,
    conditions: undefined
  }
  formRef.value?.resetFields()
}
</script>