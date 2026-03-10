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
      <el-form-item label="标题" prop="title">
        <el-input
          v-model="queryParams.title"
          placeholder="请输入标题"
          clearable
          class="!w-240px"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="是否已读" prop="isread">
        <el-select v-model="queryParams.isread" placeholder="请选择状态" clearable class="!w-240px">
          <el-option
            v-for="dict in getBoolDictOptions(DICT_TYPE.INFRA_BOOLEAN_STRING)"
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
      ref="qlTableRef"
      :data="tableData"
      :tableColumn="tableColumn"
      :tableConfig="tableConfig"
      @change-page="changePage"
      @handle-selection-change="handleSelectionChange"
      @row-click="openDetail(scope)"
    >
      <!-- 上层操作按钮 -->
      <template #btnSlot>
        <ql-button
          :btnType="'linkread'"
          :showType="'primary'"
          :strokeWidth="'5'"
          :text="'全部已读'"
          @handle-click="handleUpdateAll"
        />
        <ql-button
          :btnType="'linkdelete'"
          :showType="'info'"
          :plain="true"
          :text="'删除'"
          :disabled="selectedIds.length === 0"
          @handle-click="handleDelete"
          :loading="deleteLoading"
        />
      </template>
      <!-- 是否已读 -->
      <template #isread="{ scope }">
        <span :style="`${scope.isread ? 'color: #436fdb' : 'color: #f56c6c'}`">{{
          scope.isread ? '已读' : '未读'
        }}</span>
      </template>
      <!-- 标题 -->
      <template #title="{ scope }">
        <el-button link type="primary" @click="openDetail(scope)"> {{scope.title}} </el-button>
      </template>
    </ql-table>
  </ContentWrap>

  <!-- 表单弹窗：详情 -->
  <MyNotifyMessageDetail ref="detailRef" />
</template>

<script lang="ts" setup>
import { DICT_TYPE, getBoolDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { AdminNoticeApi, AdminNoticeVO } from '@/api/backend/adminnotice'
import MyNotifyMessageDetail from './MyNotifyMessageDetail.vue'
import { ElMessageBox } from 'element-plus'

defineOptions({ name: 'SystemMyNotify' })

const message = useMessage() // 消息

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const tableData = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  isread: undefined,
  title: ''
})
const queryFormRef = ref() // 搜索的表单
const qlTableRef = ref() // 表格的 Ref
const selectedIds = ref<number[]>([]) // 表格的选中 ID 数组

// 列表显示列
const tableColumn = ref([
  { label: '标题', slot: 'title', minWidth: '150' },
  { label: '消息内容', prop: 'content', minWidth: '200' },
  { label: '是否已读', slot: 'isread', minWidth: '80' },
  { label: '时间', prop: 'createtime', formatter: dateFormatter, minWidth: '170' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: true,
  loading: loading,
  showSummary: true,
  isPage: true,
  total: total,
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize,
  footer: 'footer'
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
    const data = await AdminNoticeApi.getAdminNoticePage(queryParams)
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
  qlTableRef.value.clearSelected()
  handleQuery()
}

/** 详情操作 */
const detailRef = ref()
const openDetail = (data: AdminNoticeVO) => {
  if (!data.isread) {
    handleReadOne(data)
  }
  detailRef.value.open(data)
}

/** 标记一条站内信已读 */
const handleReadOne = async (data) => {
  data.isread = true
  await AdminNoticeApi.updateAdminNotice(data)
  await getList()
}

/** 标记全部站内信已读 **/
const handleUpdateAll = async () => {
  await AdminNoticeApi.updateAllNotifyMessageRead()
  message.success('全部已读成功！')
  qlTableRef.value.clearSelected()
  await getList()
}

const selectedRows: any = ref([]) // 选中的数据
/** 当表格选择项发生变化时会触发该事件  */
const handleSelectionChange = (array: AdminNoticeVO[]) => {
  // console.log(array)
  selectedIds.value = []
  if (!array) {
    return
  }
  array.forEach((row) => selectedIds.value.push(row.id))
  selectedRows.value = array
}
/** 批量删除 */
const deleteLoading = ref(false)
const handleDelete = () => {
  ElMessageBox.confirm('确认删除该消息吗？', '提示', {
    confirmButtonText: '确 认',
    cancelButtonText: '取 消'
  })
    .then(async() => {
      deleteLoading.value = true
      try {
        const ids = selectedRows.value.map((item) => item.id).join(',')
        await AdminNoticeApi.batchDeleteAdminNotice(ids)
        message.success('删除成功！')
        getList()
      } finally {
        deleteLoading.value = false
      }
    })
    .catch(() => console.info('操作取消'))
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
