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
      <el-form-item label="工单编号（租户内唯一）" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          placeholder="请输入工单编号（租户内唯一）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="产品ID" prop="productId">
        <el-input
          v-model="queryParams.productId"
          placeholder="请输入产品ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="产品名称（快照，创建时固化）" prop="productName">
        <el-input
          v-model="queryParams.productName"
          placeholder="请输入产品名称（快照，创建时固化）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="产品编号（快照，创建时固化）" prop="productCode">
        <el-input
          v-model="queryParams.productCode"
          placeholder="请输入产品编号（快照，创建时固化）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工艺路线ID（快照来源，可为空）" prop="routeId">
        <el-input
          v-model="queryParams.routeId"
          placeholder="请输入工艺路线ID（快照来源，可为空）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工单状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择工单状态"
          clearable
          class="!w-240px"
        >
          <el-option label="未开始" :value="0" />
          <el-option label="执行中" :value="1" />
          <el-option label="已结束" :value="2" />
          <el-option label="已取消" :value="3" />
        </el-select>
      </el-form-item>
      <el-form-item label="计划数量" prop="planQty">
        <el-input
          v-model="queryParams.planQty"
          placeholder="请输入计划数量"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="累计良品数（报工汇总）" prop="goodQty">
        <el-input
          v-model="queryParams.goodQty"
          placeholder="请输入累计良品数（报工汇总）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="累计不良品数（报工汇总）" prop="defectQty">
        <el-input
          v-model="queryParams.defectQty"
          placeholder="请输入累计不良品数（报工汇总）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="计划开始时间" prop="planStart">
        <el-date-picker
          v-model="queryParams.planStart"
          value-format="YYYY-MM-DD"
          type="date"
          placeholder="选择计划开始时间"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="计划结束时间" prop="planEnd">
        <el-date-picker
          v-model="queryParams.planEnd"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item label="实际开始时间（点击开始时自动填充）" prop="actualStart">
        <el-date-picker
          v-model="queryParams.actualStart"
          value-format="YYYY-MM-DD"
          type="date"
          placeholder="选择实际开始时间"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="实际结束时间（点击结束时自动填充）" prop="actualEnd">
        <el-date-picker
          v-model="queryParams.actualEnd"
          value-format="YYYY-MM-DD"
          type="date"
          placeholder="选择实际结束时间"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工单二维码图片OSS URL（异步生成）" prop="qrCodeUrl">
        <el-input
          v-model="queryParams.qrCodeUrl"
          placeholder="请输入工单二维码图片OSS URL（异步生成）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="自定义字段 JSON Map<String,Object>" prop="customFields">
        <el-input
          v-model="queryParams.customFields"
          placeholder="请输入自定义字段 JSON Map<String,Object>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="queryParams.remark"
          placeholder="请输入备注"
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
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['mes:work-order:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:work-order:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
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
          v-hasPermi="['mes:work-order:create']"
        />
        <ql-button
          :btnType="'export'"
          :showType="'info'"
          :plain="true"
          :text="'导出'"
          @handle-click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:work-order:export']"
        />
      </template>
      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['mes:work-order:update']"
        />
        <ql-button
          v-if="scope.status === 0"
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'开始'"
          @handle-click="handleStart(scope.id)"
          v-hasPermi="['mes:work-order:update']"
        />
        <ql-button
          v-if="scope.status === 1 || scope.status === 2"
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'撤回'"
          @handle-click="handleRecall(scope.id)"
          v-hasPermi="['mes:work-order:update']"
        />
        <ql-button
          v-if="scope.status === 1"
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'结束'"
          @handle-click="handleFinish(scope.id)"
          v-hasPermi="['mes:work-order:update']"
        />
        <ql-button
          v-if="scope.status === 0 || scope.status === 1"
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'warning'"
          :linkText="'取消'"
          @handle-click="handleCancel(scope.id)"
          v-hasPermi="['mes:work-order:update']"
        />
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'复制'"
          @handle-click="handleCopy(scope.id)"
          v-hasPermi="['mes:work-order:create']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['mes:work-order:delete']"
        />
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <WorkOrderForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { WorkOrderApi, WorkOrderVO } from '@/api/mes/workorder'
import WorkOrderForm from './WorkOrderForm.vue'

/** 生产工单 列表 */
defineOptions({ name: 'WorkOrder' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref<WorkOrderVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总条数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  orderNo: undefined,
  productId: undefined,
  productName: undefined,
  productCode: undefined,
  routeId: undefined,
  status: undefined,
  planQty: undefined,
  goodQty: undefined,
  defectQty: undefined,
  planEnd: [],
  planStart: undefined,
  actualStart: undefined,
  actualEnd: undefined,
  qrCodeUrl: undefined,
  customFields: undefined,
  remark: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 列表显示列
const tableColumn = ref([
  { label: '工单编号', prop: 'orderNo', minWidth: '140' },
  { label: '产品名称', prop: 'productName', minWidth: '150' },
  { label: '产品编号', prop: 'productCode', minWidth: '140' },
  { label: '工艺路线', prop: 'routeId', minWidth: '120' },
  { label: '状态', prop: 'statusName', minWidth: '100' },
  { label: '进度(%)', prop: 'progressPercent', minWidth: '90' },
  { label: '超期', prop: 'overdue', minWidth: '70' },
  { label: '计划数量', prop: 'planQty', minWidth: '100' },
  { label: '良品数', prop: 'goodQty', minWidth: '100' },
  { label: '不良数', prop: 'defectQty', minWidth: '100' },
  { label: '计划开始', prop: 'planStart', formatter: dateFormatter, minWidth: '160' },
  { label: '计划结束', prop: 'planEnd', formatter: dateFormatter, minWidth: '160' },
  { label: '实际开始', prop: 'actualStart', formatter: dateFormatter, minWidth: '160' },
  { label: '实际结束', prop: 'actualEnd', formatter: dateFormatter, minWidth: '160' },
  { label: '备注', prop: 'remark', minWidth: '200' },
  { label: '创建时间', prop: 'createTime', formatter: dateFormatter, minWidth: '180' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '320' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading,
  isPage: true,
  total,
  apiKey: 'mes-workorder',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await WorkOrderApi.getWorkOrderPage(queryParams)
    tableData.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

// 翻页
const changePage = (attr, num) => {
  if (attr === '1') {
    queryParams.pageNo = num
  } else {
    queryParams.pageNo = 1
    queryParams.pageSize = num
  }
  getList()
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

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await WorkOrderApi.deleteWorkOrder(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

const handleStart = async (id: number) => {
  try {
    await message.confirm('确认开始该工单？')
    await WorkOrderApi.startWorkOrder(id)
    message.success('操作成功')
    await getList()
  } catch {}
}

const handleRecall = async (id: number) => {
  try {
    await message.confirm('确认撤回该工单？')
    await WorkOrderApi.recallWorkOrder(id)
    message.success('操作成功')
    await getList()
  } catch {}
}

const handleFinish = async (id: number) => {
  try {
    await message.confirm('确认结束该工单？')
    await WorkOrderApi.finishWorkOrder(id)
    message.success('操作成功')
    await getList()
  } catch {}
}

const handleCancel = async (id: number) => {
  try {
    await message.confirm('确认取消该工单？取消后不可恢复')
    await WorkOrderApi.cancelWorkOrder(id)
    message.success('操作成功')
    await getList()
  } catch {}
}

const handleCopy = async (id: number) => {
  try {
    await message.confirm('确认复制该工单？')
    await WorkOrderApi.copyWorkOrder(id)
    message.success('复制成功')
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
    const data = await WorkOrderApi.exportWorkOrder(queryParams)
    download.excel(data, '生产工单.xls')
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