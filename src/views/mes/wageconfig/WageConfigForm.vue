<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="产品ID（维度含product时必填）" prop="productId">
        <el-input v-model="formData.productId" placeholder="请输入产品ID（维度含product时必填）" />
      </el-form-item>
      <el-form-item label="工序ID（维度含procedure时必填）" prop="procedureId">
        <el-input v-model="formData.procedureId" placeholder="请输入工序ID（维度含procedure时必填）" />
      </el-form-item>
      <el-form-item label="用户ID（维度含user时必填）" prop="userId">
        <el-input v-model="formData.userId" placeholder="请输入用户ID（维度含user时必填）" />
      </el-form-item>
      <el-form-item label="计价方式：1计件 2计时" prop="pricingType">
        <el-select v-model="formData.pricingType" placeholder="请选择计价方式：1计件 2计时">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="工资单价（元/件 或 元/小时）" prop="unitPrice">
        <el-input v-model="formData.unitPrice" placeholder="请输入工资单价（元/件 或 元/小时）" />
      </el-form-item>
      <el-form-item label="标准时产（个/小时），可为空" prop="stdQtyPerHour">
        <el-input v-model="formData.stdQtyPerHour" placeholder="请输入标准时产（个/小时），可为空" />
      </el-form-item>
      <el-form-item label="标准工时（分钟/个），可为空" prop="stdMinutesPerItem">
        <el-input v-model="formData.stdMinutesPerItem" placeholder="请输入标准工时（分钟/个），可为空" />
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
import { WageConfigApi, WageConfigVO } from '@/api/mes/wageconfig'

/** 绩效工资配置（工价明细） 表单 */
defineOptions({ name: 'WageConfigForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  productId: undefined,
  procedureId: undefined,
  userId: undefined,
  pricingType: undefined,
  unitPrice: undefined,
  stdQtyPerHour: undefined,
  stdMinutesPerItem: undefined,
  remark: undefined
})
const formRules = reactive({
  pricingType: [{ required: true, message: '计价方式：1计件 2计时不能为空', trigger: 'change' }],
  unitPrice: [{ required: true, message: '工资单价（元/件 或 元/小时）不能为空', trigger: 'blur' }]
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
      formData.value = await WageConfigApi.getWageConfig(id)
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
    const data = formData.value as unknown as WageConfigVO
    if (formType.value === 'create') {
      await WageConfigApi.createWageConfig(data)
      message.success(t('common.createSuccess'))
    } else {
      await WageConfigApi.updateWageConfig(data)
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
    productId: undefined,
    procedureId: undefined,
    userId: undefined,
    pricingType: undefined,
    unitPrice: undefined,
    stdQtyPerHour: undefined,
    stdMinutesPerItem: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>