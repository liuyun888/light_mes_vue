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
      <el-form-item label="操作人" prop="userId">
        <el-select-v2
          v-model="queryParams.userId"
          placeholder="请选择操作人员"
          clearable
          filterable
          :options="userLists"
          :value-on-clear="() => undefined"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="操作模块" prop="type">
        <el-input
          v-model="queryParams.type"
          placeholder="请输入操作模块"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="操作名" prop="subType">
        <el-input
          v-model="queryParams.subType"
          placeholder="请输入操作名"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="操作内容" prop="action">
        <el-input
          v-model="queryParams.action"
          placeholder="请输入操作名"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="操作时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="业务编号" prop="bizId">
        <el-input
          v-model="queryParams.bizId"
          placeholder="请输入业务编号"
          clearable
          @keyup.enter="handleQuery"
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
          v-hasPermi="['system:operate-log:export']"
        />
      </template>
      <!-- 操作 -->
      <template #operate="{scope}">
        <ql-button
          :btnType="'linkdetail'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'详细'"
          @handle-click="openDetail(scope)"
          v-hasPermi="['system:operate-log:query']"
        />
      </template>
    </ql-table>
  </ContentWrap>

  <!-- 表单弹窗：详情 -->
  <OperateLogDetail ref="detailRef" />
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as OperateLogApi from '@/api/system/operatelog'
import OperateLogDetail from './OperateLogDetail.vue'
import { userLists, userListsInit } from '@/utils/dictLists' // 下拉框数据

defineOptions({ name: 'SystemOperateLog' })

const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const tableData = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  userId: undefined,
  type: undefined,
  subType: undefined,
  action: undefined,
  createTime: [],
  bizId: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 列表显示列
const tableColumn = ref([
  { label: '日志编号', prop: 'id', minWidth: '100' },
  { label: '操作人', prop: 'userName', minWidth: '150' },
  { label: '操作模块', prop: 'type', minWidth: '150' },
  { label: '操作名', prop: 'subType', minWidth: '150' },
  { label: '操作内容', prop: 'action', minWidth: '300' },
  { label: '操作时间', prop: 'createTime', formatter: dateFormatter, minWidth: '170' },
  { label: '业务编号', prop: 'bizId', minWidth: '150' },
  { label: '操作 IP', prop: 'userIp', minWidth: '150' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '100' }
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
    const data = await OperateLogApi.getOperateLogPage(queryParams)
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
const openDetail = (data: OperateLogApi.OperateLogVO) => {
  detailRef.value.open(data)
}

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await OperateLogApi.exportOperateLog(queryParams)
    download.excel(data, '操作日志.xlsx')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(async () => {
  // 下拉框数据实时更新
  userListsInit()
  
  await getList()
})
</script>
