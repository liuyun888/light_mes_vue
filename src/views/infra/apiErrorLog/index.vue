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
      <el-form-item label="用户编号" prop="userId">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入用户编号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="用户类型" prop="userType">
        <el-select
          v-model="queryParams.userType"
          placeholder="请选择用户类型"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.USER_TYPE)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="应用名" prop="applicationName">
        <el-input
          v-model="queryParams.applicationName"
          placeholder="请输入应用名"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="异常时间" prop="exceptionTime">
        <el-date-picker
          v-model="queryParams.exceptionTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="处理状态" prop="processStatus">
        <el-select
          v-model="queryParams.processStatus"
          placeholder="请选择处理状态"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.INFRA_API_ERROR_LOG_PROCESS_STATUS)"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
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
    <ql-table
      :data="tableData"
      :tableColumn="tableColumn"
      :tableConfig="tableConfig"
      @change-page="changePage"
    >
      <!-- 上层操作按钮 -->
      <template #btnSlot>
        <ql-button
          :btnType="'export'"
          :showType="'info'"
          :plain="true"
          :text="'导出'"
          @handle-click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['infra:api-error-log:export']"
        />
      </template>
      <!-- 用户类型 -->
      <template #userType="{ scope }">
        <dict-tag :type="DICT_TYPE.USER_TYPE" :value="scope.userType" />
      </template>
      <!-- 处理状态 -->
      <template #processStatus="{ scope }">
        <dict-tag
          :type="DICT_TYPE.INFRA_API_ERROR_LOG_PROCESS_STATUS"
          :value="scope.processStatus"
        />
      </template>
      <!-- 操作 -->
      <template #operate="{ scope }">
        <el-button
          link
          type="primary"
          @click="openDetail(scope)"
          v-hasPermi="['infra:api-error-log:query']"
        >
          详细
        </el-button>
        <el-button
          link
          type="primary"
          v-if="scope.processStatus === InfraApiErrorLogProcessStatusEnum.INIT"
          @click="handleProcess(scope.id, InfraApiErrorLogProcessStatusEnum.DONE)"
          v-hasPermi="['infra:api-error-log:update-status']"
        >
          已处理
        </el-button>
        <el-button
          link
          type="primary"
          v-if="scope.processStatus === InfraApiErrorLogProcessStatusEnum.INIT"
          @click="handleProcess(scope.id, InfraApiErrorLogProcessStatusEnum.IGNORE)"
          v-hasPermi="['infra:api-error-log:update-status']"
        >
          已忽略
        </el-button>
      </template>
    </ql-table>
  </ContentWrap>

  <!-- 表单弹窗：详情 -->
  <ApiErrorLogDetail ref="detailRef" />
</template>

<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as ApiErrorLogApi from '@/api/infra/apiErrorLog'
import ApiErrorLogDetail from './ApiErrorLogDetail.vue'
import { InfraApiErrorLogProcessStatusEnum } from '@/utils/constants'

defineOptions({ name: 'InfraApiErrorLog' })

const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const tableData = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: null,
  userType: null,
  applicationName: null,
  requestUrl: null,
  processStatus: null,
  exceptionTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 列表显示列
const tableColumn = ref([
  { label: '日志编号', prop: 'id', minWidth: '100' },
  { label: '用户编号', prop: 'userId', minWidth: '100' },
  { label: '用户类型', slot: 'userType', minWidth: '100' },
  { label: '应用名', prop: 'applicationName', minWidth: '150' },
  { label: '请求方法', prop: 'requestMethod', minWidth: '100' },
  { label: '请求地址', prop: 'requestUrl', minWidth: '300' },
  { label: '异常发生时间', prop: 'exceptionTime', formatter: dateFormatter, minWidth: '170' },
  { label: '异常名', prop: 'exceptionName', minWidth: '150' },
  { label: '处理状态', slot: 'processStatus', minWidth: '150' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '200' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading: loading,
  isPage: true,
  total: total,
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize
})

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

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ApiErrorLogApi.getApiErrorLogPage(queryParams)
    tableData.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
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

/** 详情操作 */
const detailRef = ref()
const openDetail = (data: ApiErrorLogApi.ApiErrorLogVO) => {
  detailRef.value.open(data)
}

/** 处理已处理 / 已忽略的操作 **/
const handleProcess = async (id: number, processStatus: number) => {
  try {
    // 操作的二次确认
    const type = processStatus === InfraApiErrorLogProcessStatusEnum.DONE ? '已处理' : '已忽略'
    await message.confirm('确认标记为' + type + '?')
    // 执行操作
    await ApiErrorLogApi.updateApiErrorLogPage(id, processStatus)
    await message.success(type)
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
    const data = await ApiErrorLogApi.exportApiErrorLog(queryParams)
    download.excel(data, '异常日志.xlsx')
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
