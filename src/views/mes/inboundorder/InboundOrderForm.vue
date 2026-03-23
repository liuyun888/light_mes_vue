<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="920px">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="110px"
      v-loading="formLoading"
    >
      <el-row :gutter="12">
        <el-col :span="12">
          <el-form-item label="入库单号" prop="inboundNo">
            <el-input v-model="formData.inboundNo" placeholder="租户内唯一" :disabled="readonly" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="入库类型" prop="inboundType">
            <el-select
              v-model="formData.inboundType"
              placeholder="请选择"
              class="!w-full"
              :disabled="readonly"
            >
              <el-option label="生产入库" :value="1" />
              <el-option label="采购入库" :value="2" />
              <el-option label="其他入库" :value="3" />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="工单ID" prop="workOrderId">
            <el-input
              v-model="workOrderIdStr"
              :disabled="readonly"
              placeholder="生产入库时可填，可选"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="工单编号" prop="workOrderNo">
            <el-input v-model="formData.workOrderNo" :disabled="readonly" />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="状态">
            <el-tag v-if="formData.status === 0" type="warning">待审核</el-tag>
            <el-tag v-else-if="formData.status === 1" type="success">已审核</el-tag>
            <el-tag v-else-if="formData.status === 2" type="info">已驳回</el-tag>
            <span v-else class="text-gray-400">-</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="汇总数量">
            <span>{{ totalQtyDisplay }}</span>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="备注" prop="remark">
            <el-input v-model="formData.remark" type="textarea" :rows="2" :disabled="readonly" />
          </el-form-item>
        </el-col>
      </el-row>

      <el-form-item label="明细" prop="items" required>
        <div class="w-full">
          <el-button v-if="!readonly" type="primary" link @click="addRow">+ 增行</el-button>
          <el-table :data="formData.items" border size="small" class="mt-8px">
            <el-table-column label="产品" min-width="200">
              <template #default="{ row, $index }">
                <el-select
                  v-model="row.productId"
                  filterable
                  placeholder="选择产品"
                  class="!w-full"
                  :disabled="readonly"
                  @change="onProductChange(row)"
                >
                  <el-option
                    v-for="p in productOptions"
                    :key="p.id"
                    :label="`${p.code} ${p.name}`"
                    :value="p.id"
                  />
                </el-select>
              </template>
            </el-table-column>
            <el-table-column label="数量" width="140">
              <template #default="{ row }">
                <el-input-number
                  v-model="row.qty"
                  :min="0"
                  :precision="4"
                  :controls="true"
                  class="!w-full"
                  :disabled="readonly"
                />
              </template>
            </el-table-column>
            <el-table-column label="行备注" min-width="140">
              <template #default="{ row }">
                <el-input v-model="row.remark" :disabled="readonly" />
              </template>
            </el-table-column>
            <el-table-column v-if="!readonly" label="操作" width="70" fixed="right">
              <template #default="{ $index }">
                <el-button type="danger" link @click="removeRow($index)">删</el-button>
              </template>
            </el-table-column>
          </el-table>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button v-if="!readonly" @click="submitForm" type="primary" :disabled="formLoading"
        >确 定</el-button
      >
      <el-button @click="dialogVisible = false">{{ readonly ? '关 闭' : '取 消' }}</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { ProductApi } from '@/api/mes/product'
import { InboundOrderApi } from '@/api/mes/inboundorder'

defineOptions({ name: 'InboundOrderForm' })

interface ItemRow {
  productId?: number
  qty?: number
  remark?: string
  productName?: string
  productCode?: string
}

const { t } = useI18n()
const message = useMessage()

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const productOptions = ref<any[]>([])

const formData = ref<{
  id?: number
  inboundNo?: string
  inboundType?: number
  workOrderId?: number
  workOrderNo?: string
  status?: number
  remark?: string
  items: ItemRow[]
}>({
  items: []
})

const readonly = computed(() => formData.value.status === 1)

/** 工单 ID 用字符串输入，避免 el-input-number 把空变成 0 */
const workOrderIdStr = computed({
  get: () =>
    formData.value.workOrderId != null ? String(formData.value.workOrderId) : '',
  set: (v: string) => {
    const t = v?.trim()
    formData.value.workOrderId = t ? Number(t) : undefined
  }
})

const totalQtyDisplay = computed(() => {
  const sum = (formData.value.items || []).reduce((s, r) => s + (Number(r.qty) || 0), 0)
  return sum || '-'
})

const formRules = reactive({
  inboundNo: [{ required: true, message: '入库单号不能为空', trigger: 'blur' }],
  inboundType: [{ required: true, message: '请选择入库类型', trigger: 'change' }],
  items: [
    {
      validator: (_rule, _val, callback) => {
        const rows = formData.value.items || []
        if (!rows.length) {
          callback(new Error('请至少一行明细'))
          return
        }
        for (const r of rows) {
          if (!r.productId) {
            callback(new Error('明细需选择产品'))
            return
          }
          if (r.qty == null || Number(r.qty) <= 0) {
            callback(new Error('明细数量需大于 0'))
            return
          }
        }
        callback()
      },
      trigger: 'change'
    }
  ]
})

const formRef = ref()

const loadProducts = async () => {
  const data = await ProductApi.getProductPage({ pageNo: 1, pageSize: 500 })
  productOptions.value = data?.list || []
}

const onProductChange = (row: ItemRow) => {
  const p = productOptions.value.find((x) => x.id === row.productId)
  if (p) {
    row.productName = p.name
    row.productCode = p.code
  }
}

const addRow = () => {
  formData.value.items.push({ productId: undefined, qty: undefined, remark: '' })
}

const removeRow = (index: number) => {
  formData.value.items.splice(index, 1)
}

const resetForm = () => {
  formData.value = {
    items: [{ productId: undefined, qty: undefined, remark: '' }]
  }
  formRef.value?.resetFields()
}

const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  await loadProducts()
  if (id) {
    formLoading.value = true
    try {
      const detail = await InboundOrderApi.getInboundOrderDetail(id)
      formData.value = {
        id: detail.id,
        inboundNo: detail.inboundNo,
        inboundType: detail.inboundType,
        workOrderId: detail.workOrderId,
        workOrderNo: detail.workOrderNo,
        status: detail.status,
        remark: detail.remark,
        items: (detail.items || []).map((it) => ({
          productId: it.productId,
          qty: it.qty,
          remark: it.remark,
          productName: it.productName,
          productCode: it.productCode
        }))
      }
      if (!formData.value.items.length) {
        addRow()
      }
      if (detail.status === 1) {
        dialogTitle.value = '查看入库单（已审核）'
      }
    } finally {
      formLoading.value = false
    }
  }
}

defineExpose({ open })

const emit = defineEmits(['success'])

const buildPayload = () => ({
  id: formData.value.id,
  inboundNo: formData.value.inboundNo,
  inboundType: formData.value.inboundType,
  workOrderId:
    formData.value.workOrderId != null && !Number.isNaN(formData.value.workOrderId)
      ? formData.value.workOrderId
      : undefined,
  workOrderNo: formData.value.workOrderNo,
  remark: formData.value.remark,
  items: (formData.value.items || []).map((r) => ({
    productId: r.productId,
    qty: r.qty,
    remark: r.remark
  }))
})

const submitForm = async () => {
  await formRef.value.validate()
  formLoading.value = true
  try {
    const data = buildPayload()
    if (formType.value === 'create') {
      await InboundOrderApi.createInboundOrder(data as any)
      message.success(t('common.createSuccess'))
    } else {
      await InboundOrderApi.updateInboundOrder(data as any)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}
</script>
