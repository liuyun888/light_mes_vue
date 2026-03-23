<template>
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="工单号" prop="workOrderNo">
        <el-input
          v-model="queryParams.workOrderNo"
          placeholder="模糊查询"
          clearable
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="产品名称" prop="productName">
        <el-input
          v-model="queryParams.productName"
          placeholder="模糊查询"
          clearable
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="产品规格" prop="productSpec">
        <el-input
          v-model="queryParams.productSpec"
          placeholder="模糊查询"
          clearable
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="工序名称" prop="procedureName">
        <el-input
          v-model="queryParams.procedureName"
          placeholder="模糊查询"
          clearable
          class="!w-200px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="任务状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-160px">
          <el-option label="未开始" :value="0" />
          <el-option label="执行中" :value="1" />
          <el-option label="已结束" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="被指派人ID" prop="assigneeId">
        <el-input
          v-model.number="queryParams.assigneeId"
          placeholder="用户ID"
          clearable
          class="!w-140px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始"
          end-placeholder="结束"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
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

  <ContentWrap>
    <ql-table2
      :data="tableData"
      :tableColumn="tableColumn"
      :tableConfig="tableConfig"
      @change-page="changePage"
    >
      <template #btnSlot>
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
          :linkText="'分配'"
          @handle-click="openAssign(scope.row)"
          v-hasPermi="['mes:task:update']"
        />
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.row.id)"
          v-hasPermi="['mes:task:update']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.row.id)"
          v-hasPermi="['mes:task:delete']"
        />
      </template>
    </ql-table2>
  </ContentWrap>

  <TaskForm ref="formRef" @success="getList" />

  <Dialog v-model="assignVisible" title="分配任务" width="520">
    <el-form label-width="100px">
      <el-form-item label="被指派人">
        <el-select
          v-model="assignUserIds"
          multiple
          filterable
          placeholder="选择用户（覆盖原分配）"
          class="!w-100%"
        >
          <el-option
            v-for="u in userOptions"
            :key="u.id"
            :label="u.nickname + ' (' + u.id + ')'"
            :value="u.id"
          />
        </el-select>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="assignVisible = false">取 消</el-button>
      <el-button type="primary" :loading="assignLoading" @click="submitAssign">确 定</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { TaskApi, TaskVO } from '@/api/mes/task'
import * as UserApi from '@/api/system/user'
import TaskForm from './TaskForm.vue'

defineOptions({ name: 'Task' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const tableData = ref<TaskVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  workOrderNo: undefined as string | undefined,
  productName: undefined as string | undefined,
  productSpec: undefined as string | undefined,
  procedureName: undefined as string | undefined,
  status: undefined as number | undefined,
  assigneeId: undefined as number | undefined,
  createTime: [] as string[]
})
const queryFormRef = ref()
const exportLoading = ref(false)

const tableColumn = ref([
  { label: '工单号', prop: 'workOrderNo', minWidth: '140' },
  { label: '产品', prop: 'productName', minWidth: '120' },
  { label: '工序', prop: 'procedureName', minWidth: '120' },
  { label: '顺序', prop: 'seq', minWidth: '72' },
  { label: '状态', prop: 'statusName', minWidth: '88' },
  { label: '被指派人', prop: 'assigneeNames', minWidth: '140' },
  { label: '进度%', prop: 'progressPercent', minWidth: '88' },
  { label: '计划数', prop: 'planQty', minWidth: '88' },
  { label: '良品', prop: 'goodQty', minWidth: '88' },
  { label: '计划开始', prop: 'planStart', formatter: dateFormatter, minWidth: '160' },
  { label: '计划结束', prop: 'planEnd', formatter: dateFormatter, minWidth: '160' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '200' }
])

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

const changePage = (attr, num) => {
  if (attr === '1') {
    queryParams.pageNo = num
  } else {
    queryParams.pageNo = 1
    queryParams.pageSize = num
  }
  getList()
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

const handleDelete = async (id: number) => {
  try {
    await message.delConfirm()
    await TaskApi.deleteTask(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await TaskApi.exportTask(queryParams)
    download.excel(data, '工序任务.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 分配 */
const assignVisible = ref(false)
const assignLoading = ref(false)
const assignTaskId = ref<number>()
const assignUserIds = ref<number[]>([])
const userOptions = ref<UserApi.UserVO[]>([])

const parseAssigneeIds = (json?: string): number[] => {
  if (!json || !json.trim()) return []
  try {
    const arr = JSON.parse(json)
    return Array.isArray(arr) ? arr.map((x) => Number(x)) : []
  } catch {
    return []
  }
}

const openAssign = async (row: TaskVO) => {
  assignTaskId.value = row.id
  assignUserIds.value = parseAssigneeIds(row.assigneeIds)
  userOptions.value = await UserApi.getSimpleUserList()
  assignVisible.value = true
}

const submitAssign = async () => {
  if (!assignTaskId.value) return
  if (!assignUserIds.value?.length) {
    message.warning('请选择至少一名用户')
    return
  }
  assignLoading.value = true
  try {
    await TaskApi.assignTask({ taskId: assignTaskId.value, userIds: assignUserIds.value })
    message.success('分配成功')
    assignVisible.value = false
    await getList()
  } finally {
    assignLoading.value = false
  }
}

onMounted(() => {
  getList()
})
</script>
