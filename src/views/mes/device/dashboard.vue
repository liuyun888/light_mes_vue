<template>
  <ContentWrap>
    <el-form :inline="true" class="-mb-15px" @submit.prevent>
      <el-form-item label="工作日">
        <el-date-picker
          v-model="workDate"
          type="date"
          value-format="YYYY-MM-DD"
          placeholder="默认当天"
          class="!w-200px"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="loadBoard">查询</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>
  <ContentWrap>
    <el-table v-loading="loading" :data="list" border stripe>
      <el-table-column label="设备" prop="deviceName" min-width="140" />
      <el-table-column label="编号" prop="deviceCode" min-width="120" />
      <el-table-column label="工序" prop="procedureName" min-width="120" />
      <el-table-column label="工单" prop="workOrderNo" min-width="140" />
      <el-table-column label="产品" prop="productName" min-width="140" />
      <el-table-column label="计划" prop="planQty" min-width="90" />
      <el-table-column label="实际" prop="actualQty" min-width="90" />
      <el-table-column label="进度%" prop="progressPercent" min-width="90" />
      <el-table-column label="班次累计" prop="shiftActualQty" min-width="100" />
      <el-table-column label="在线" prop="onlineStatus" width="80" />
    </el-table>
  </ContentWrap>
</template>

<script setup lang="ts">
import { DeviceOutputDashboardApi, DeviceOutputBoardVO } from '@/api/mes/device'

defineOptions({ name: 'MesDeviceDashboard' })

const loading = ref(false)
const list = ref<DeviceOutputBoardVO[]>([])
const workDate = ref<string>()

const loadBoard = async () => {
  loading.value = true
  try {
    const params = workDate.value ? { workDate: workDate.value } : {}
    list.value = (await DeviceOutputDashboardApi.getBoard(params)) as DeviceOutputBoardVO[]
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  loadBoard()
})
</script>
