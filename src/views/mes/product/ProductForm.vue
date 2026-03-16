<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="产品编号（创建后不可修改）" prop="code">
        <el-input
          v-model="formData.code"
          placeholder="请输入产品编号（创建后不可修改）"
          :disabled="formType === 'update'"
        />
      </el-form-item>
      <el-form-item label="产品名称" prop="name">
        <el-input v-model="formData.name" placeholder="请输入产品名称" />
      </el-form-item>
      <el-form-item label="规格型号" prop="spec">
        <el-input v-model="formData.spec" placeholder="请输入规格型号" />
      </el-form-item>
      <el-form-item label="计量单位" prop="unitId">
        <el-select v-model="formData.unitId" placeholder="请选择计量单位" clearable class="w-100%">
          <el-option
            v-for="item in unitOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="默认工艺路线" prop="defaultRouteId">
        <el-select
          v-model="formData.defaultRouteId"
          placeholder="请选择默认工艺路线"
          clearable
          class="w-100%"
        >
          <el-option
            v-for="item in routeOptions"
            :key="item.id"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item v-if="formType === 'update'" label="当前库存">
        <el-input v-model="formData.stockQty" disabled />
      </el-form-item>
      <el-form-item label="库存预警数量，低于该值时报警" prop="stockWarnQty">
        <el-input v-model="formData.stockWarnQty" placeholder="请输入库存预警数量，低于该值时报警" />
      </el-form-item>
      <el-form-item label="自定义字段 JSON Map<String,Object>" prop="customFields">
        <el-input v-model="formData.customFields" placeholder="请输入自定义字段 JSON Map<String,Object>" />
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
import { ProductApi, ProductVO } from '@/api/mes/product'
import { UnitApi, UnitSimpleVO } from '@/api/mes/unit'
import { RouteApi, RouteVO } from '@/api/mes/route'

/** 产品定义 表单 */
defineOptions({ name: 'ProductForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  code: undefined,
  name: undefined,
  spec: undefined,
  unitId: undefined,
  defaultRouteId: undefined,
  stockQty: undefined,
  stockWarnQty: undefined,
  customFields: undefined,
  remark: undefined
})
const formRules = reactive({
  code: [{ required: true, message: '产品编号（创建后不可修改）不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '产品名称不能为空', trigger: 'blur' }],
  unitId: [{ required: false, message: '请选择计量单位', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref

// 下拉选项
const unitOptions = ref<UnitSimpleVO[]>([])
const routeOptions = ref<RouteVO[]>([])

const loadOptions = async () => {
  unitOptions.value = await UnitApi.getSimpleUnitList()
  routeOptions.value = await RouteApi.getSimpleRouteList()
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  await loadOptions()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await ProductApi.getProduct(id)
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
    const data = formData.value as unknown as ProductVO
    if (formType.value === 'create') {
      await ProductApi.createProduct(data)
      message.success(t('common.createSuccess'))
    } else {
      await ProductApi.updateProduct(data)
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
    code: undefined,
    name: undefined,
    spec: undefined,
    unitId: undefined,
    defaultRouteId: undefined,
    stockQty: undefined,
    stockWarnQty: undefined,
    customFields: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>