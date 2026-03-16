<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="工单编号（租户内唯一）" prop="orderNo">
        <el-input v-model="formData.orderNo" placeholder="请输入工单编号（租户内唯一）" />
      </el-form-item>
      <el-form-item label="产品" prop="productId">
        <el-select
          v-model="formData.productId"
          filterable
          clearable
          class="!w-360px"
          placeholder="请选择产品"
          @change="onProductChange"
        >
          <el-option
            v-for="p in productOptions"
            :key="p.id"
            :label="`${p.code} - ${p.name}`"
            :value="p.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="产品编号">
        <el-input v-model="formData.productCode" disabled placeholder="自动带出" />
      </el-form-item>
      <el-form-item label="产品名称">
        <el-input v-model="formData.productName" disabled placeholder="自动带出" />
      </el-form-item>
      <el-form-item label="工艺路线" prop="routeId">
        <el-select
          v-model="formData.routeId"
          filterable
          clearable
          class="!w-360px"
          placeholder="可选：选择工艺路线（优先生效）"
          @change="onRouteChange"
        >
          <el-option v-for="r in routeOptions" :key="r.id" :label="r.name" :value="r.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="手选工序" prop="procedureIds">
        <el-select
          v-model="formData.procedureIds"
          multiple
          filterable
          clearable
          class="!w-360px"
          placeholder="可选：手选工序（与工艺路线二选一）"
          :disabled="!!formData.routeId"
        >
          <el-option v-for="p in procedureOptions" :key="p.id" :label="p.name" :value="p.id" />
        </el-select>
        <div class="text-xs text-gray-500 mt-6px">
          未选择路线/工序时：若产品有默认工艺路线，将自动套用；否则工单允许无任务。
        </div>
      </el-form-item>
      <el-form-item label="计划数量" prop="planQty">
        <el-input-number v-model="formData.planQty" :min="0" :precision="2" class="!w-360px" />
      </el-form-item>
      <el-form-item label="计划开始时间" prop="planStart">
        <el-date-picker
          v-model="formData.planStart"
          type="datetime"
          value-format="x"
          placeholder="选择计划开始时间"
        />
      </el-form-item>
      <el-form-item label="计划结束时间" prop="planEnd">
        <el-date-picker
          v-model="formData.planEnd"
          type="datetime"
          value-format="x"
          placeholder="选择计划结束时间"
        />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input v-model="formData.remark" type="textarea" :rows="3" placeholder="请输入备注" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { WorkOrderApi, WorkOrderVO } from '@/api/mes/workorder'
import { ProductApi, ProductVO } from '@/api/mes/product'
import { RouteApi, RouteVO } from '@/api/mes/route'
import { ProcedureApi, ProcedureVO } from '@/api/mes/procedure'

/** 生产工单 表单 */
defineOptions({ name: 'WorkOrderForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改

const productOptions = ref<ProductVO[]>([])
const routeOptions = ref<RouteVO[]>([])
const procedureOptions = ref<ProcedureVO[]>([])

const formData = ref({
  id: undefined,
  orderNo: undefined,
  productId: undefined,
  productName: undefined,
  productCode: undefined,
  routeId: undefined,
  procedureIds: [] as number[],
  planQty: undefined,
  planStart: undefined,
  planEnd: undefined,
  remark: undefined
})
const formRules = reactive({
  orderNo: [{ required: true, message: '工单编号（租户内唯一）不能为空', trigger: 'blur' }],
  productId: [{ required: true, message: '请选择产品', trigger: 'change' }],
  planQty: [{ required: true, message: '计划数量不能为空', trigger: 'blur' }]
})
const formRef = ref() // 表单 Ref

const loadOptions = async () => {
  const [routes, products, procedures] = await Promise.all([
    RouteApi.getSimpleRouteList(),
    ProductApi.getProductPage({ pageNo: 1, pageSize: 1000 }),
    ProcedureApi.getProcedurePage({ pageNo: 1, pageSize: 1000 })
  ])
  routeOptions.value = routes
  productOptions.value = products.list
  procedureOptions.value = procedures.list
}

const onProductChange = (productId: number) => {
  const p = productOptions.value.find((x) => x.id === productId)
  formData.value.productName = p?.name
  formData.value.productCode = p?.code
  // 默认套用产品默认路线（可手动清空）
  if (formType.value === 'create' && p?.defaultRouteId) {
    formData.value.routeId = p.defaultRouteId
    formData.value.procedureIds = []
  }
}

const onRouteChange = (routeId: number | undefined) => {
  if (routeId) {
    formData.value.procedureIds = []
  }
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
      formData.value = await WorkOrderApi.getWorkOrder(id)
      formData.value.procedureIds = (formData.value as any).procedureIds || []
      onProductChange((formData.value as any).productId)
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
    const data = formData.value as unknown as WorkOrderVO
    if (formType.value === 'create') {
      await WorkOrderApi.createWorkOrder(data)
      message.success(t('common.createSuccess'))
    } else {
      await WorkOrderApi.updateWorkOrder(data)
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
    orderNo: undefined,
    productId: undefined,
    productName: undefined,
    productCode: undefined,
    routeId: undefined,
    procedureIds: [],
    planQty: undefined,
    planStart: undefined,
    planEnd: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>