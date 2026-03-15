<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="产品ID" prop="productId">
        <el-input v-model="formData.productId" placeholder="请输入产品ID" />
      </el-form-item>
      <el-form-item label="产品名称（快照）" prop="productName">
        <el-input v-model="formData.productName" placeholder="请输入产品名称（快照）" />
      </el-form-item>
      <el-form-item label="产品编号（快照）" prop="productCode">
        <el-input v-model="formData.productCode" placeholder="请输入产品编号（快照）" />
      </el-form-item>
      <el-form-item label="业务类型：1入库 2出库" prop="bizType">
        <el-select v-model="formData.bizType" placeholder="请选择业务类型：1入库 2出库">
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="关联业务单据ID（入库单/出库单ID）" prop="bizId">
        <el-input v-model="formData.bizId" placeholder="请输入关联业务单据ID（入库单/出库单ID）" />
      </el-form-item>
      <el-form-item label="关联业务单据编号（快照）" prop="bizNo">
        <el-input v-model="formData.bizNo" placeholder="请输入关联业务单据编号（快照）" />
      </el-form-item>
      <el-form-item label="变动数量（正数入库，负数出库）" prop="qty">
        <el-input v-model="formData.qty" placeholder="请输入变动数量（正数入库，负数出库）" />
      </el-form-item>
      <el-form-item label="变动前库存数量" prop="beforeQty">
        <el-input v-model="formData.beforeQty" placeholder="请输入变动前库存数量" />
      </el-form-item>
      <el-form-item label="变动后库存数量" prop="afterQty">
        <el-input v-model="formData.afterQty" placeholder="请输入变动后库存数量" />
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
import { StockTransactionApi, StockTransactionVO } from '@/api/mes/stocktransaction'

/** 库存收发明细流水 表单 */
defineOptions({ name: 'StockTransactionForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  productId: undefined,
  productName: undefined,
  productCode: undefined,
  bizType: undefined,
  bizId: undefined,
  bizNo: undefined,
  qty: undefined,
  beforeQty: undefined,
  afterQty: undefined,
  remark: undefined
})
const formRules = reactive({
  productId: [{ required: true, message: '产品ID不能为空', trigger: 'blur' }],
  productName: [{ required: true, message: '产品名称（快照）不能为空', trigger: 'blur' }],
  productCode: [{ required: true, message: '产品编号（快照）不能为空', trigger: 'blur' }],
  bizType: [{ required: true, message: '业务类型：1入库 2出库不能为空', trigger: 'change' }],
  bizId: [{ required: true, message: '关联业务单据ID（入库单/出库单ID）不能为空', trigger: 'blur' }],
  bizNo: [{ required: true, message: '关联业务单据编号（快照）不能为空', trigger: 'blur' }],
  qty: [{ required: true, message: '变动数量（正数入库，负数出库）不能为空', trigger: 'blur' }],
  beforeQty: [{ required: true, message: '变动前库存数量不能为空', trigger: 'blur' }],
  afterQty: [{ required: true, message: '变动后库存数量不能为空', trigger: 'blur' }]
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
      formData.value = await StockTransactionApi.getStockTransaction(id)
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
    const data = formData.value as unknown as StockTransactionVO
    if (formType.value === 'create') {
      await StockTransactionApi.createStockTransaction(data)
      message.success(t('common.createSuccess'))
    } else {
      await StockTransactionApi.updateStockTransaction(data)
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
    productName: undefined,
    productCode: undefined,
    bizType: undefined,
    bizId: undefined,
    bizNo: undefined,
    qty: undefined,
    beforeQty: undefined,
    afterQty: undefined,
    remark: undefined
  }
  formRef.value?.resetFields()
}
</script>