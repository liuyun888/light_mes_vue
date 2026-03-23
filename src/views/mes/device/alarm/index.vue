<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" inline label-width="80px">
      <el-form-item label="设备ID">
        <el-input-number v-model="queryParams.deviceId" :min="1" clearable class="!w-160px" />
      </el-form-item>
      <el-form-item label="告警状态">
        <el-select v-model="queryParams.alarmStatus" clearable placeholder="全部" class="!w-140px">
          <el-option label="未恢复" :value="0" />
          <el-option label="已恢复" :value="1" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery" v-hasPermi="['mes:device:alarm:query']">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" border stripe>
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="deviceName" label="设备" min-width="120" />
      <el-table-column prop="pointName" label="采集点" min-width="120" />
      <el-table-column prop="alarmType" label="类型" width="90" align="center" />
      <el-table-column prop="alarmValue" label="告警值" width="100" />
      <el-table-column prop="thresholdValue" label="阈值" width="100" />
      <el-table-column prop="alarmTime" label="告警时间" min-width="170" />
      <el-table-column prop="alarmStatus" label="状态" width="90" align="center">
        <template #default="{ row }">
          <el-tag v-if="row.alarmStatus === 0" type="danger">未恢复</el-tag>
          <el-tag v-else type="success">已恢复</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="120" fixed="right" align="center">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            @click="openConfirm(row)"
            v-hasPermi="['mes:device:alarm:update']"
            >确认</el-button
          >
        </template>
      </el-table-column>
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <el-dialog title="确认告警" v-model="confirmOpen" width="480px">
    <el-input v-model="confirmRemark" type="textarea" :rows="3" placeholder="备注（可选）" />
    <template #footer>
      <el-button @click="confirmOpen = false">取消</el-button>
      <el-button type="primary" @click="submitConfirm">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { MesDeviceAlarmApi } from '@/api/mes/device'

defineOptions({ name: 'MesDeviceAlarm' })

const message = useMessage()

const loading = ref(false)
const list = ref<any[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  deviceId: undefined as number | undefined,
  alarmStatus: undefined as number | undefined
})

const confirmOpen = ref(false)
const confirmId = ref<number>()
const confirmRemark = ref('')

const getList = async () => {
  loading.value = true
  try {
    const data = await MesDeviceAlarmApi.getAlarmPage(queryParams)
    list.value = data.list || []
    total.value = data.total || 0
  } finally {
    loading.value = false
  }
}

const handleQuery = () => {
  queryParams.pageNo = 1
  getList()
}

const resetQuery = () => {
  queryParams.deviceId = undefined
  queryParams.alarmStatus = undefined
  handleQuery()
}

const openConfirm = (row: any) => {
  confirmId.value = row.id
  confirmRemark.value = ''
  confirmOpen.value = true
}

const submitConfirm = async () => {
  if (!confirmId.value) return
  await MesDeviceAlarmApi.confirmAlarm({ id: confirmId.value, confirmRemark: confirmRemark.value })
  message.success('已确认')
  confirmOpen.value = false
  getList()
}

onMounted(() => getList())
</script>
