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
      <el-form-item label="任务ID" prop="taskId">
        <el-input
          v-model="queryParams.taskId"
          placeholder="请输入任务ID，关联 mes_task.id"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工单ID" prop="workOrderId">
        <el-input
          v-model="queryParams.workOrderId"
          placeholder="请输入工单ID（冗余，加速查询）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工序ID" prop="procedureId">
        <el-input
          v-model="queryParams.procedureId"
          placeholder="请输入工序ID（冗余）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工序名称" prop="procedureName">
        <el-input
          v-model="queryParams.procedureName"
          placeholder="请输入工序名称（快照）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="报工人ID" prop="userId">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入报工人用户ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="报工人" prop="userName">
        <el-input
          v-model="queryParams.userName"
          placeholder="请输入报工人姓名（快照）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="计价方式" prop="pricingType">
        <el-select
          v-model="queryParams.pricingType"
          placeholder="请选择计价方式：1计件 2计时 3混合"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="报工数" prop="reportQty">
        <el-input
          v-model="queryParams.reportQty"
          placeholder="请输入原始报工数（工人填写，配比换算前）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="良品数" prop="goodQty">
        <el-input
          v-model="queryParams.goodQty"
          placeholder="请输入良品数（= report_qty × report_ratio）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="不良品数" prop="defectQty">
        <el-input
          v-model="queryParams.defectQty"
          placeholder="请输入不良品数"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="不良明细" prop="defectDetail">
        <el-input
          v-model="queryParams.defectDetail"
          placeholder="请输入不良品明细 JSON Array<{itemId,itemName,qty}>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="开始时间" prop="startTime">
        <el-date-picker
          v-model="queryParams.startTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item label="结束时间" prop="endTime">
        <el-date-picker
          v-model="queryParams.endTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item label="工时(分钟)" prop="workMinutes">
        <el-input
          v-model="queryParams.workMinutes"
          placeholder="请输入实际工作时长（分钟，由开始/结束时间自动计算）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工资(元)" prop="wageAmount">
        <el-input
          v-model="queryParams.wageAmount"
          placeholder="请输入计算所得工资（元）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="照片" prop="photos">
        <el-input
          v-model="queryParams.photos"
          placeholder="请输入报工照片OSS URL列表 JSON Array<String>（最多10张）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="采集数据" prop="collectData">
        <el-input
          v-model="queryParams.collectData"
          placeholder="请输入采集数据 JSON Map<String,Object>（工序配置的采集字段值）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="自定义字段" prop="customFields">
        <el-input
          v-model="queryParams.customFields"
          placeholder="请输入自定义字段 JSON Map<String,Object>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="审批状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择审批状态：0待审批 1已通过 2已驳回"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="审批人ID" prop="approveUserId">
        <el-input
          v-model="queryParams.approveUserId"
          placeholder="请输入审批人用户ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="审批时间" prop="approveTime">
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
      <el-form-item label="审批备注" prop="approveRemark">
        <el-input
          v-model="queryParams.approveRemark"
          placeholder="请输入审批备注（驳回原因）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="报工备注" prop="remark">
        <el-input
          v-model="queryParams.remark"
          placeholder="请输入报工备注"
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
          v-hasPermi="['mes:record:create']"
        />
        <ql-button
          :btnType="'export'"
          :showType="'info'"
          :plain="true"
          :text="'导出'"
          @handle-click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:record:export']"
        />
      </template>
      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['mes:record:update']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['mes:record:delete']"
        />
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <RecordForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { RecordApi, RecordVO } from '@/api/mes/record'
import RecordForm from './RecordForm.vue'

/** 报工记录 列表 */
defineOptions({ name: 'Record' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref<RecordVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总条数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  taskId: undefined,
  workOrderId: undefined,
  procedureId: undefined,
  procedureName: undefined,
  userId: undefined,
  userName: undefined,
  pricingType: undefined,
  reportQty: undefined,
  goodQty: undefined,
  defectQty: undefined,
  defectDetail: undefined,
  startTime: [],
  endTime: [],
  workMinutes: undefined,
  wageAmount: undefined,
  photos: undefined,
  collectData: undefined,
  customFields: undefined,
  status: undefined,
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
  { label: '工单ID', prop: 'workOrderId', minWidth: '120' },
  { label: '工序名称', prop: 'procedureName', minWidth: '150' },
  { label: '报工人', prop: 'userName', minWidth: '140' },
  { label: '计价方式', prop: 'pricingType', minWidth: '100' },
  { label: '原始报工数', prop: 'reportQty', minWidth: '120' },
  { label: '良品数', prop: 'goodQty', minWidth: '100' },
  { label: '不良数', prop: 'defectQty', minWidth: '100' },
  { label: '开始时间', prop: 'startTime', formatter: dateFormatter, minWidth: '160' },
  { label: '结束时间', prop: 'endTime', formatter: dateFormatter, minWidth: '160' },
  { label: '工时(分钟)', prop: 'workMinutes', minWidth: '100' },
  { label: '工资(元)', prop: 'wageAmount', minWidth: '100' },
  { label: '审批状态', prop: 'status', minWidth: '100' },
  { label: '审批人', prop: 'approveUserId', minWidth: '100' },
  { label: '审批时间', prop: 'approveTime', formatter: dateFormatter, minWidth: '160' },
  { label: '备注', prop: 'remark', minWidth: '200' },
  { label: '创建时间', prop: 'createTime', formatter: dateFormatter, minWidth: '180' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '180' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading,
  isPage: true,
  total,
  apiKey: 'mes-record',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await RecordApi.getRecordPage(queryParams)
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
    await RecordApi.deleteRecord(id)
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
    const data = await RecordApi.exportRecord(queryParams)
    download.excel(data, '报工记录.xls')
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