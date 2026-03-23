<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" inline label-width="80px">
      <el-form-item label="设备ID">
        <el-input-number v-model="queryParams.deviceId" :min="1" clearable class="!w-160px" />
      </el-form-item>
      <el-form-item label="采集点ID">
        <el-input-number v-model="queryParams.pointId" :min="1" clearable class="!w-160px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery" v-hasPermi="['mes:device:log:query']">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" border stripe>
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="deviceName" label="设备" min-width="120" />
      <el-table-column prop="pointName" label="采集点" min-width="120" />
      <el-table-column prop="rawValue" label="原始值" width="100" />
      <el-table-column prop="engValue" label="工程值" width="100" />
      <el-table-column prop="collectSuccess" label="成功" width="70" align="center">
        <template #default="{ row }">
          <el-tag :type="row.collectSuccess ? 'success' : 'danger'">{{ row.collectSuccess ? '是' : '否' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="errorMsg" label="错误信息" min-width="160" show-overflow-tooltip />
      <el-table-column prop="collectTime" label="采集时间" min-width="170" />
    </el-table>
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>
</template>

<script setup lang="ts">
import { MesDeviceCollectLogApi } from '@/api/mes/device'

defineOptions({ name: 'MesDeviceCollectLog' })

const loading = ref(false)
const list = ref<any[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  deviceId: undefined as number | undefined,
  pointId: undefined as number | undefined
})

const getList = async () => {
  loading.value = true
  try {
    const data = await MesDeviceCollectLogApi.getCollectLogPage(queryParams)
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
  queryParams.pointId = undefined
  handleQuery()
}

onMounted(() => getList())
</script>
