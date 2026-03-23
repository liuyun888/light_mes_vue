<template>
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="88px"
    >
      <el-form-item label="工单号" prop="workOrderNo">
        <el-input v-model="queryParams.workOrderNo" placeholder="模糊" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="工序名称" prop="procedureName">
        <el-input v-model="queryParams.procedureName" placeholder="模糊" clearable class="!w-200px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="报工人ID" prop="userId">
        <el-input v-model.number="queryParams.userId" placeholder="用户ID" clearable class="!w-140px" @keyup.enter="handleQuery" />
      </el-form-item>
      <el-form-item label="审批状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-140px">
          <el-option label="待审批" :value="0" />
          <el-option label="已通过" :value="1" />
          <el-option label="已驳回" :value="2" />
        </el-select>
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
        <el-button type="primary" @click="handleQuery"><Icon icon="ep:search" class="mr-5px" />搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" />重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <ql-table2 :data="tableData" :tableColumn="tableColumn" :tableConfig="tableConfig" @change-page="changePage">
      <template #btnSlot>
        <ql-button
          :btnType="'add'"
          :showType="'primary'"
          :text="'新增报工'"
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
          v-if="scope.status === 0"
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'通过'"
          @handle-click="handleApprove(scope.id)"
          v-hasPermi="['mes:record:approve']"
        />
        <ql-button
          v-if="scope.status === 0"
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'warning'"
          :linkText="'驳回'"
          @handle-click="handleReject(scope.id)"
          v-hasPermi="['mes:record:approve']"
        />
        <ql-button
          v-if="scope.status === 1"
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'info'"
          :linkText="'取消审批'"
          @handle-click="handleCancelApprove(scope.id)"
          v-hasPermi="['mes:record:approve']"
        />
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

  <RecordForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { RecordApi, RecordVO } from '@/api/mes/record'
import RecordForm from './RecordForm.vue'
import { ElMessageBox } from 'element-plus'

defineOptions({ name: 'Record' })

const message = useMessage()
const { t } = useI18n()

const loading = ref(true)
const tableData = ref<RecordVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  workOrderNo: undefined as string | undefined,
  procedureName: undefined as string | undefined,
  userId: undefined as number | undefined,
  status: undefined as number | undefined,
  createTime: [] as string[]
})
const queryFormRef = ref()
const exportLoading = ref(false)

const tableColumn = ref([
  { label: '工单号', prop: 'workOrderNo', minWidth: '130' },
  { label: '产品', prop: 'productName', minWidth: '120' },
  { label: '工序', prop: 'procedureName', minWidth: '120' },
  { label: '报工人', prop: 'userName', minWidth: '100' },
  { label: '原始良品', prop: 'reportQty', minWidth: '90' },
  { label: '折算良品', prop: 'goodQty', minWidth: '90' },
  { label: '不良', prop: 'defectQty', minWidth: '72' },
  { label: '工时', prop: 'workHoursDisplay', minWidth: '100' },
  { label: '工资', prop: 'wageAmount', minWidth: '80' },
  { label: '状态', prop: 'statusName', minWidth: '88' },
  { label: '创建时间', prop: 'createTime', formatter: dateFormatter, minWidth: '160' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '260' }
])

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

const changePage = (attr, num) => {
  if (attr === '1') queryParams.pageNo = num
  else {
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
    await RecordApi.deleteRecord(id)
    message.success(t('common.delSuccess'))
    await getList()
  } catch {}
}

const handleApprove = async (id: number) => {
  try {
    await message.confirm('确认审批通过该报工？')
    await RecordApi.approve(id, '')
    message.success('已通过')
    await getList()
  } catch {}
}

const handleReject = async (id: number) => {
  try {
    const { value } = await ElMessageBox.prompt('请输入驳回原因', '驳回报工', {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      inputPattern: /\S+/,
      inputErrorMessage: '原因不能为空'
    })
    await RecordApi.reject(id, value as string)
    message.success('已驳回')
    await getList()
  } catch {}
}

const handleCancelApprove = async (id: number) => {
  try {
    await message.confirm('确认取消审批？报工将回到待审批。')
    await RecordApi.cancelApprove(id)
    message.success('已取消审批')
    await getList()
  } catch {}
}

const handleExport = async () => {
  try {
    await message.exportConfirm()
    exportLoading.value = true
    const data = await RecordApi.exportRecord(queryParams)
    download.excel(data, '报工记录.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

onMounted(() => {
  getList()
})
</script>
