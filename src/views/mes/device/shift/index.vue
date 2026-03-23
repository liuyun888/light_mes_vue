<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" inline label-width="80px">
      <el-form-item label="设备ID">
        <el-input-number v-model="queryParams.deviceId" :min="1" clearable class="!w-160px" />
      </el-form-item>
      <el-form-item label="状态">
        <el-select v-model="queryParams.status" clearable placeholder="全部" class="!w-140px">
          <el-option label="进行中" :value="1" />
          <el-option label="已结束" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery" v-hasPermi="['mes:device:shift:query']">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
        <el-button type="success" @click="startOpen = true" v-hasPermi="['mes:device:shift:create']"
          >开始班次</el-button
        >
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" border stripe>
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="deviceName" label="设备" min-width="120" />
      <el-table-column prop="workDate" label="工作日" width="120" />
      <el-table-column prop="workOrderNo" label="工单" min-width="120" />
      <el-table-column prop="procedureName" label="工序" min-width="100" />
      <el-table-column prop="actualQty" label="实际产量" width="100" align="right" />
      <el-table-column prop="status" label="状态" width="90" align="center">
        <template #default="{ row }">
          <el-tag v-if="row.status === 1" type="success">进行中</el-tag>
          <el-tag v-else-if="row.status === 2" type="info">已结束</el-tag>
          <span v-else>{{ row.status }}</span>
        </template>
      </el-table-column>
      <el-table-column label="操作" width="220" fixed="right" align="center">
        <template #default="{ row }">
          <el-button
            link
            type="warning"
            v-if="row.status === 1"
            @click="handleEnd(row)"
            v-hasPermi="['mes:device:shift:update']"
            >结束班次</el-button
          >
          <el-button
            link
            type="primary"
            @click="handleRefresh(row)"
            v-hasPermi="['mes:device:shift:update']"
            >重算日汇总</el-button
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

  <!-- 开始班次：按设计文档 MesDeviceShiftStartReqVO 全量字段 -->
  <el-dialog title="开始班次" v-model="startOpen" width="560px" destroy-on-close @closed="resetStart">
    <el-form ref="startRef" :model="startForm" :rules="startRules" label-width="120px">
      <el-form-item label="设备ID" prop="deviceId">
        <el-input-number v-model="startForm.deviceId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="班次类型" prop="shiftType">
        <el-input-number v-model="startForm.shiftType" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="工单ID" prop="workOrderId">
        <el-input-number v-model="startForm.workOrderId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="工单号" prop="workOrderNo">
        <el-input v-model="startForm.workOrderNo" />
      </el-form-item>
      <el-form-item label="任务ID" prop="taskId">
        <el-input-number v-model="startForm.taskId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="工序ID" prop="procedureId">
        <el-input-number v-model="startForm.procedureId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="工序名称" prop="procedureName">
        <el-input v-model="startForm.procedureName" />
      </el-form-item>
      <el-form-item label="产品ID" prop="productId">
        <el-input-number v-model="startForm.productId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="产品名称" prop="productName">
        <el-input v-model="startForm.productName" />
      </el-form-item>
      <el-form-item label="产量采集点ID" prop="outputPointId">
        <el-input-number v-model="startForm.outputPointId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="计数模式" prop="counterMode">
        <el-select v-model="startForm.counterMode" class="!w-full">
          <el-option label="1 累计计数" :value="1" />
          <el-option label="2 瞬时计数" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="计划数量">
        <el-input-number v-model="startForm.planQty" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="startForm.remark" type="textarea" :rows="2" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="startOpen = false">取消</el-button>
      <el-button type="primary" @click="submitStart">确定</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { MesDeviceShiftApi } from '@/api/mes/device'

defineOptions({ name: 'MesDeviceShift' })

const message = useMessage()

const loading = ref(false)
const list = ref<any[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  deviceId: undefined as number | undefined,
  status: undefined as number | undefined
})

const getList = async () => {
  loading.value = true
  try {
    const data = await MesDeviceShiftApi.getShiftPage(queryParams)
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
  queryParams.status = undefined
  handleQuery()
}

const handleEnd = async (row: any) => {
  await message.confirm('确认结束该班次？')
  await MesDeviceShiftApi.endShift({ id: row.id, endReason: '' })
  message.success('已结束')
  getList()
}

const handleRefresh = async (row: any) => {
  if (!row.deviceId || !row.procedureId || !row.workDate) {
    message.warning('缺少设备/工序/工作日，无法重算')
    return
  }
  const workDate = String(row.workDate).slice(0, 10)
  await MesDeviceShiftApi.refreshDaily({
    deviceId: row.deviceId,
    workDate,
    procedureId: row.procedureId
  })
  message.success('已触发重算')
}

const startOpen = ref(false)
const startRef = ref()
const startForm = reactive({
  deviceId: undefined as number | undefined,
  shiftType: 1,
  workOrderId: undefined as number | undefined,
  workOrderNo: '',
  taskId: undefined as number | undefined,
  procedureId: undefined as number | undefined,
  procedureName: '',
  productId: undefined as number | undefined,
  productName: '',
  outputPointId: undefined as number | undefined,
  counterMode: 1,
  planQty: undefined as number | undefined,
  remark: ''
})

const startRules = {
  deviceId: [{ required: true, message: '必填', trigger: 'blur' }],
  shiftType: [{ required: true, message: '必填', trigger: 'blur' }],
  workOrderId: [{ required: true, message: '必填', trigger: 'blur' }],
  workOrderNo: [{ required: true, message: '必填', trigger: 'blur' }],
  taskId: [{ required: true, message: '必填', trigger: 'blur' }],
  procedureId: [{ required: true, message: '必填', trigger: 'blur' }],
  procedureName: [{ required: true, message: '必填', trigger: 'blur' }],
  productId: [{ required: true, message: '必填', trigger: 'blur' }],
  productName: [{ required: true, message: '必填', trigger: 'blur' }],
  outputPointId: [{ required: true, message: '必填', trigger: 'blur' }],
  counterMode: [{ required: true, message: '必填', trigger: 'blur' }]
}

const resetStart = () => {
  startRef.value?.resetFields()
}

const submitStart = async () => {
  await startRef.value?.validate()
  await MesDeviceShiftApi.startShift(startForm)
  message.success('班次已开始')
  startOpen.value = false
  getList()
}

onMounted(() => getList())
</script>
