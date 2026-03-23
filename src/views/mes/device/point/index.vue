<template>
  <ContentWrap>
    <el-form class="-mb-15px" :model="queryParams" inline label-width="80px">
      <el-form-item label="设备ID">
        <el-input-number v-model="queryParams.deviceId" :min="1" clearable class="!w-160px" placeholder="设备ID" />
      </el-form-item>
      <el-form-item label="采集点名称">
        <el-input v-model="queryParams.pointName" clearable class="!w-180px" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleQuery" v-hasPermi="['mes:device:point:query']">搜索</el-button>
        <el-button @click="resetQuery">重置</el-button>
        <el-button type="success" @click="openForm()" v-hasPermi="['mes:device:point:create']">新增</el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <ContentWrap>
    <el-table v-loading="loading" :data="list" border stripe>
      <el-table-column prop="id" label="ID" width="80" align="center" />
      <el-table-column prop="deviceId" label="设备ID" width="90" align="center" />
      <el-table-column prop="pointName" label="名称" min-width="120" />
      <el-table-column prop="pointCode" label="编码" min-width="100" />
      <el-table-column prop="address" label="PLC地址" min-width="120" />
      <el-table-column prop="dataType" label="类型" width="90" />
      <el-table-column prop="pointRole" label="角色" width="80" align="center" />
      <el-table-column prop="enabled" label="启用" width="70" align="center">
        <template #default="{ row }">{{ row.enabled ? '是' : '否' }}</template>
      </el-table-column>
      <el-table-column prop="createTime" label="创建时间" min-width="160" />
      <el-table-column label="操作" width="160" fixed="right" align="center">
        <template #default="{ row }">
          <el-button
            link
            type="primary"
            @click="openForm(row)"
            v-hasPermi="['mes:device:point:update']"
            >编辑</el-button
          >
          <el-button
            link
            type="danger"
            @click="handleDelete(row)"
            v-hasPermi="['mes:device:point:delete']"
            >删除</el-button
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

  <el-dialog :title="form.id ? '编辑采集点' : '新增采集点'" v-model="dialogVisible" width="640px" destroy-on-close>
    <el-form ref="formRef" :model="form" :rules="rules" label-width="110px">
      <el-form-item label="设备ID" prop="deviceId">
        <el-input-number v-model="form.deviceId" :min="1" class="!w-full" />
      </el-form-item>
      <el-form-item label="采集点名称" prop="pointName">
        <el-input v-model="form.pointName" />
      </el-form-item>
      <el-form-item label="采集点编码" prop="pointCode">
        <el-input v-model="form.pointCode" />
      </el-form-item>
      <el-form-item label="PLC地址" prop="address">
        <el-input v-model="form.address" placeholder="如 D100、40001" />
      </el-form-item>
      <el-form-item label="数据类型" prop="dataType">
        <el-input v-model="form.dataType" placeholder="如 INT32" />
      </el-form-item>
      <el-form-item label="点角色" prop="pointRole">
        <el-input-number v-model="form.pointRole" :min="0" class="!w-full" />
      </el-form-item>
      <el-form-item label="比例系数" prop="scaleFactor">
        <el-input-number v-model="form.scaleFactor" :precision="4" class="!w-full" />
      </el-form-item>
      <el-form-item label="偏移" prop="scaleOffset">
        <el-input-number v-model="form.scaleOffset" :precision="4" class="!w-full" />
      </el-form-item>
      <el-form-item label="启用">
        <el-switch v-model="form.enabled" />
      </el-form-item>
      <el-form-item label="备注">
        <el-input v-model="form.remark" type="textarea" :rows="2" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="dialogVisible = false">取消</el-button>
      <el-button type="primary" @click="submitForm">保存</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { MesDevicePointApi } from '@/api/mes/device'

defineOptions({ name: 'MesDevicePoint' })

const message = useMessage()

const loading = ref(false)
const list = ref<any[]>([])
const total = ref(0)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  deviceId: undefined as number | undefined,
  pointName: undefined as string | undefined
})

const dialogVisible = ref(false)
const formRef = ref()
const form = reactive<any>({
  id: undefined,
  deviceId: undefined,
  pointName: '',
  pointCode: '',
  address: '',
  dataType: 'INT32',
  pointRole: 1,
  scaleFactor: 1,
  scaleOffset: 0,
  enabled: true,
  remark: ''
})

const rules = {
  deviceId: [{ required: true, message: '必填', trigger: 'blur' }],
  pointName: [{ required: true, message: '必填', trigger: 'blur' }],
  pointCode: [{ required: true, message: '必填', trigger: 'blur' }],
  address: [{ required: true, message: '必填', trigger: 'blur' }]
}

const getList = async () => {
  loading.value = true
  try {
    const data = await MesDevicePointApi.getPointPage(queryParams)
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
  queryParams.pointName = undefined
  handleQuery()
}

const openForm = async (row?: any) => {
  if (row?.id) {
    const detail = await MesDevicePointApi.getPoint(row.id)
    Object.assign(form, detail)
  } else {
    Object.assign(form, {
      id: undefined,
      deviceId: undefined,
      pointName: '',
      pointCode: '',
      address: '',
      dataType: 'INT32',
      pointRole: 1,
      scaleFactor: 1,
      scaleOffset: 0,
      enabled: true,
      remark: ''
    })
  }
  dialogVisible.value = true
}

const submitForm = async () => {
  await formRef.value?.validate()
  if (form.id) {
    await MesDevicePointApi.updatePoint(form)
    message.success('更新成功')
  } else {
    await MesDevicePointApi.createPoint(form)
    message.success('创建成功')
  }
  dialogVisible.value = false
  getList()
}

const handleDelete = async (row: any) => {
  await message.delConfirm()
  await MesDevicePointApi.deletePoint(row.id)
  message.success('删除成功')
  getList()
}

onMounted(() => getList())
</script>
