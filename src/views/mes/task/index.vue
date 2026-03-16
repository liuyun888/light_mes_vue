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
      <el-form-item label="工单ID，关联 mes_work_order.id" prop="workOrderId">
        <el-input
          v-model="queryParams.workOrderId"
          placeholder="请输入工单ID，关联 mes_work_order.id"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工序ID，关联 mes_procedure.id" prop="procedureId">
        <el-input
          v-model="queryParams.procedureId"
          placeholder="请输入工序ID，关联 mes_procedure.id"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工序名称（快照，创建时固化）" prop="procedureName">
        <el-input
          v-model="queryParams.procedureName"
          placeholder="请输入工序名称（快照，创建时固化）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工序顺序，从1开始" prop="seq">
        <el-input
          v-model="queryParams.seq"
          placeholder="请输入工序顺序，从1开始"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="任务状态：0未开始 1执行中 2已结束" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择任务状态：0未开始 1执行中 2已结束"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="计价方式（冗余自工序）：1计件 2计时 3混合" prop="pricingType">
        <el-select
          v-model="queryParams.pricingType"
          placeholder="请选择计价方式（冗余自工序）：1计件 2计时 3混合"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="计划数量（继承自工艺路线或工单）" prop="planQty">
        <el-input
          v-model="queryParams.planQty"
          placeholder="请输入计划数量（继承自工艺路线或工单）"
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
      <el-form-item label="报工数配比（继承自工序）" prop="reportRatio">
        <el-input
          v-model="queryParams.reportRatio"
          placeholder="请输入报工数配比（继承自工序）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="分配人员ID列表 JSON Array<Long>" prop="assigneeIds">
        <el-input
          v-model="queryParams.assigneeIds"
          placeholder="请输入分配人员ID列表 JSON Array<Long>"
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
          value-format="YYYY-MM-DD"
          type="date"
          placeholder="选择计划结束时间"
          clearable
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
          v-hasPermi="['mes:task:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:task:export']"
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
          v-hasPermi="['mes:task:create']"
        />
        <ql-button
          :btnType="'export'"
          :showType="'info'"
          :plain="true"
          :text="'导出'"
          @handle-click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:task:export']"
        />
      </template>
      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['mes:task:update']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['mes:task:delete']"
        />
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <TaskForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { TaskApi, TaskVO } from '@/api/mes/task'
import TaskForm from './TaskForm.vue'

/** 工序任务（工单下每道工序对应一条记录） 列表 */
defineOptions({ name: 'Task' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref<TaskVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总条数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  workOrderId: undefined,
  procedureId: undefined,
  procedureName: undefined,
  seq: undefined,
  status: undefined,
  pricingType: undefined,
  planQty: undefined,
  goodQty: undefined,
  defectQty: undefined,
  reportRatio: undefined,
  assigneeIds: undefined,
  planStart: undefined,
  planStart: [],
  planEnd: undefined,
  planEnd: [],
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 列表显示列
const tableColumn = ref([
  { label: '工单ID', prop: 'workOrderId', minWidth: '120' },
  { label: '工序名称', prop: 'procedureName', minWidth: '150' },
  { label: '顺序', prop: 'seq', minWidth: '80' },
  { label: '状态', prop: 'status', minWidth: '100' },
  { label: '计价方式', prop: 'pricingType', minWidth: '100' },
  { label: '计划数量', prop: 'planQty', minWidth: '100' },
  { label: '良品数', prop: 'goodQty', minWidth: '100' },
  { label: '不良数', prop: 'defectQty', minWidth: '100' },
  { label: '报工配比', prop: 'reportRatio', minWidth: '100' },
  { label: '计划开始', prop: 'planStart', formatter: dateFormatter, minWidth: '160' },
  { label: '计划结束', prop: 'planEnd', formatter: dateFormatter, minWidth: '160' },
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
  apiKey: 'mes-task',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await TaskApi.getTaskPage(queryParams)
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
    await TaskApi.deleteTask(id)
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
    const data = await TaskApi.exportTask(queryParams)
    download.excel(data, '工序任务（工单下每道工序对应一条记录）.xls')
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