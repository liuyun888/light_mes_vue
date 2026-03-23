<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="出库单号" prop="outboundNo">
        <el-input
          v-model="queryParams.outboundNo"
          placeholder="请输入出库单编号（租户内唯一）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="出库类型" prop="outboundType">
        <el-select v-model="queryParams.outboundType" placeholder="出库类型" clearable class="!w-240px">
          <el-option label="生产领料" :value="1" />
          <el-option label="销售出库" :value="2" />
          <el-option label="其他出库" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="工单ID" prop="workOrderId">
        <el-input
          v-model="queryParams.workOrderId"
          placeholder="请输入关联工单ID（生产领料时填写）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工单编号" prop="workOrderNo">
        <el-input
          v-model="queryParams.workOrderNo"
          placeholder="请输入关联工单编号（冗余快照）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="状态" clearable class="!w-240px">
          <el-option label="待审核" :value="0" />
          <el-option label="已审核" :value="1" />
          <el-option label="已驳回" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="总数量" prop="totalQty">
        <el-input
          v-model="queryParams.totalQty"
          placeholder="请输入出库总数量"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="审核人ID" prop="approveUserId">
        <el-input
          v-model="queryParams.approveUserId"
          placeholder="请输入审核人用户ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="审核时间" prop="approveTime">
        <el-date-picker
          v-model="queryParams.approveTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item label="审核备注" prop="approveRemark">
        <el-input
          v-model="queryParams.approveRemark"
          placeholder="请输入审核备注"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="queryParams.remark"
          placeholder="请输入出库备注"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item>
        <ql-button
          :btnType="'search'"
          :showType="'primary'"
          :text="'搜索'"
          @handle-click="handleQuery"
        />
        <ql-button
          :btnType="'reset'"
          :showType="'info'"
          :plain="true"
          :text="'重置'"
          @handle-click="resetQuery"
        />
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <ql-table2
      :data="tableData"
      :tableColumn="tableColumn"
      :tableConfig="tableConfig"
      @change-page="changePage"
    >
      <template #btnSlot>
        <ql-button
          :btnType="'add'"
          :showType="'primary'"
          :strokeWidth="'5'"
          :text="'新增'"
          @handle-click="openForm('create')"
          v-hasPermi="['mes:outbound-order:create']"
        />
        <ql-button
          :btnType="'export'"
          :showType="'info'"
          :plain="true"
          :text="'导出'"
          @handle-click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:outbound-order:export']"
        />
      </template>
      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['mes:outbound-order:update']"
        />
        <ql-button
          v-if="scope.status === 0"
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'success'"
          :linkText="'审核'"
          @handle-click="handleApprove(scope.id)"
          v-hasPermi="['mes:outbound-order:update']"
        />
        <ql-button
          v-if="scope.status === 0"
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'warning'"
          :linkText="'驳回'"
          @handle-click="handleReject(scope.id)"
          v-hasPermi="['mes:outbound-order:update']"
        />
        <ql-button
          v-if="scope.status !== 1"
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'danger'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['mes:outbound-order:delete']"
        />
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <OutboundOrderForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { ElMessageBox } from 'element-plus'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { OutboundOrderApi, OutboundOrderVO } from '@/api/mes/outboundorder'
import OutboundOrderForm from './OutboundOrderForm.vue'

/** 出库单 列表 */
defineOptions({ name: 'OutboundOrder' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref<OutboundOrderVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总条数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  outboundNo: undefined,
  outboundType: undefined,
  workOrderId: undefined,
  workOrderNo: undefined,
  status: undefined,
  totalQty: undefined,
  approveUserId: undefined,
  approveTime: [],
  approveRemark: undefined,
  remark: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 列表显示列
const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '80', align: 'center' },
  { label: '出库单号', prop: 'outboundNo', minWidth: '140', align: 'center' },
  { label: '出库类型', prop: 'outboundType', minWidth: '120', align: 'center' },
  { label: '工单ID', prop: 'workOrderId', minWidth: '120', align: 'center' },
  { label: '工单编号', prop: 'workOrderNo', minWidth: '140', align: 'center' },
  {
    label: '状态',
    prop: 'status',
    minWidth: '100',
    align: 'center',
    formatter: (_row, _column, v) =>
      v === 0 ? '待审核' : v === 1 ? '已审核' : v === 2 ? '已驳回' : String(v ?? '-')
  },
  { label: '总数量', prop: 'totalQty', minWidth: '120', align: 'center' },
  { label: '审核人ID', prop: 'approveUserId', minWidth: '120', align: 'center' },
  { label: '审核时间', prop: 'approveTime', formatter: dateFormatter, minWidth: '180', align: 'center' },
  { label: '审核备注', prop: 'approveRemark', minWidth: '180', align: 'center' },
  { label: '备注', prop: 'remark', minWidth: '180', align: 'center' },
  { label: '创建时间', prop: 'createTime', formatter: dateFormatter, minWidth: '180', align: 'center' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '280', align: 'center' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading,
  isPage: true,
  total,
  apiKey: 'mes-outboundorder',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await OutboundOrderApi.getOutboundOrderPage(queryParams)
    tableData.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleApprove = async (id: number) => {
  try {
    const { value } = await ElMessageBox.prompt('审核备注（可选）', '审核通过出库', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPlaceholder: '选填'
    })
    await OutboundOrderApi.approveOutboundOrder({ id, approveRemark: value })
    message.success('已审核出库')
    await getList()
  } catch (_) {
    /* cancel */
  }
}

const handleReject = async (id: number) => {
  try {
    const { value } = await ElMessageBox.prompt('驳回原因（可选）', '驳回出库单', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPlaceholder: '选填'
    })
    await OutboundOrderApi.rejectOutboundOrder({ id, approveRemark: value })
    message.success('已驳回')
    await getList()
  } catch (_) {
    /* cancel */
  }
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await OutboundOrderApi.deleteOutboundOrder(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await OutboundOrderApi.exportOutboundOrder(queryParams)
    download.excel(data, '出库单.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>