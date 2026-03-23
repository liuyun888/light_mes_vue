<template>
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="设备名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入设备名称"
          clearable
          class="!w-240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="设备编号" prop="code">
        <el-input
          v-model="queryParams.code"
          placeholder="请输入设备编号"
          clearable
          class="!w-240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="全部" clearable class="!w-160px">
          <el-option label="停用" :value="0" />
          <el-option label="启用" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item label="车间" prop="workshop">
        <el-input
          v-model="queryParams.workshop"
          placeholder="车间"
          clearable
          class="!w-200px"
          @keyup.enter="handleQuery"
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
      <template #btnSlot><span /></template>
      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'连通测试'"
          @handle-click="handlePing(scope.id)"
          v-hasPermi="['mes:device:query']"
        />
      </template>
    </ql-table2>
  </ContentWrap>
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import { MesDeviceApi, MesDeviceVO } from '@/api/mes/device'

defineOptions({ name: 'MesDevice' })

const message = useMessage()

const loading = ref(true)
const tableData = ref<MesDeviceVO[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined as string | undefined,
  code: undefined as string | undefined,
  status: undefined as number | undefined,
  workshop: undefined as string | undefined
})
const queryFormRef = ref()

const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '80', align: 'center' },
  { label: '名称', prop: 'name', minWidth: '140' },
  { label: '编号', prop: 'code', minWidth: '120' },
  { label: '协议', prop: 'protocolType', minWidth: '100' },
  { label: 'IP', prop: 'ipAddress', minWidth: '120' },
  { label: '端口', prop: 'port', minWidth: '80' },
  { label: '车间', prop: 'workshop', minWidth: '100' },
  { label: '状态', prop: 'status', minWidth: '80' },
  { label: '在线', prop: 'onlineStatus', minWidth: '80' },
  { label: '创建时间', prop: 'createTime', formatter: dateFormatter, minWidth: '170' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '120', align: 'center' }
])

const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading,
  isPage: true,
  total,
  apiKey: 'mes-device',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize
})

const getList = async () => {
  loading.value = true
  try {
    const data = await MesDeviceApi.getDevicePage(queryParams)
    tableData.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

const changePage = (attr: string, num: number) => {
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
  queryFormRef.value?.resetFields()
  handleQuery()
}

const handlePing = async (id: number) => {
  try {
    const ok = await MesDeviceApi.pingDevice(id)
    message.success(ok ? '设备可达' : '设备不可达')
  } catch {
    message.error('探测失败')
  }
}

onMounted(() => {
  getList()
})
</script>
