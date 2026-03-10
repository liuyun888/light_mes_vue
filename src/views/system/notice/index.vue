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
      <el-form-item label="公告标题" prop="title">
        <el-input
          v-model="queryParams.title"
          placeholder="请输入公告标题"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="公告状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择公告状态"
          clearable
          class="!w-240px"
        >
          <el-option
            v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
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
    <ql-table2
      :data="tableData"
      :tableColumn="tableColumn"
      :tableConfig="tableConfig"
      @change-page="changePage"
    >
      <!-- 上层操作按钮 -->
      <template #btnSlot>
        <ql-button
          :btnType="'add'"
          :showType="'primary'"
          :text="'新增'"
          @handle-click="openForm('create')"
          v-hasPermi="['system:notice:create']"
        />
      </template>
      <!-- 公告类型 -->
      <template #type="{ scope }">
        <dict-tag :type="DICT_TYPE.SYSTEM_NOTICE_TYPE" :value="scope.type" />
      </template>
      <!-- 状态 -->
      <template #status="{ scope }">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.status" />
      </template>
      <!-- 操作 -->
      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['system:notice:update']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['system:notice:delete']"
        />
        <ql-button
          :btnType="'send'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'推送'"
          @handle-click="handlePush(scope.id)"
          v-hasPermi="['system:notice:update']"
        />
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <NoticeForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as NoticeApi from '@/api/system/notice'
import NoticeForm from './NoticeForm.vue'

defineOptions({ name: 'SystemNotice' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const tableData = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  title: '',
  type: undefined,
  status: undefined
})
const queryFormRef = ref() // 搜索的表单

// 列表显示列
const tableColumn = ref([
  { label: '公告编号', prop: 'id', minWidth: '100' },
  { label: '公告标题', prop: 'title', minWidth: '150' },
  { label: '公告类型', slot: 'type', minWidth: '150' },
  { label: '状态', slot: 'status', minWidth: '150' },
  { label: '创建时间', prop: 'createTime', formatter: dateFormatter, minWidth: '170' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '150' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading: loading,
  isPage: true,
  total: total,
  apiKey: 'system-messages-notice',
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

/** 查询公告列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await NoticeApi.getNoticePage(queryParams)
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

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await NoticeApi.deleteNotice(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 推送按钮操作 */
const handlePush = async (id: number) => {
  try {
    // 推送的二次确认
    await message.confirm('是否推送所选中通知？')
    // 发起推送
    await NoticeApi.pushNotice(id)
    message.success(t('推送成功'))
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
