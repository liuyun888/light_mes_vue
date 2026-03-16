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
      <el-form-item label="方案名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入方案名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="业务类型" prop="bizType">
        <el-select
          v-model="queryParams.bizType"
          placeholder="请选择业务类型：1工单 2任务 3报工"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="使用范围" prop="scopeType">
        <el-select
          v-model="queryParams.scopeType"
          placeholder="请选择使用范围：1全部人 2指定生产人员"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="指定人员" prop="scopeUserIds">
        <el-input
          v-model="queryParams.scopeUserIds"
          placeholder="请输入指定人员ID列表 JSON Array<Long>（scope_type=2时填写）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="筛选条件" prop="conditions">
        <el-input
          v-model="queryParams.conditions"
          placeholder="请输入筛选条件 JSON Array<{field,op,value}>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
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
    <ql-table2
      :data="tableData"
      :tableColumn="tableColumn"
      :tableConfig="tableConfig"
      @change-page="changePage"
    >
      <template #btnSlot>
        <ql-button
          :btnType="'add'"
          :showType="'primary'"
          :strokeWidth="'5'"
          :text="'新增'"
          @handle-click="openForm('create')"
          v-hasPermi="['mes:filter-scheme:create']"
        />
        <ql-button
          :btnType="'export'"
          :showType="'info'"
          :plain="true"
          :text="'导出'"
          @handle-click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:filter-scheme:export']"
        />
      </template>
      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['mes:filter-scheme:update']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'danger'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['mes:filter-scheme:delete']"
        />
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <FilterSchemeForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { FilterSchemeApi, FilterSchemeVO } from '@/api/mes/filterscheme'
import FilterSchemeForm from './FilterSchemeForm.vue'

/** 筛选方案（APP端数据可见范围控制） 列表 */
defineOptions({ name: 'FilterScheme' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref<FilterSchemeVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总条数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  bizType: undefined,
  scopeType: undefined,
  scopeUserIds: undefined,
  conditions: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 列表显示列
const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '80', align: 'center' },
  { label: '方案名称', prop: 'name', minWidth: '140', align: 'center' },
  { label: '业务类型', prop: 'bizType', minWidth: '100', align: 'center' },
  { label: '使用范围', prop: 'scopeType', minWidth: '100', align: 'center' },
  { label: '指定人员', prop: 'scopeUserIds', minWidth: '160', align: 'center' },
  { label: '筛选条件', prop: 'conditions', minWidth: '200', align: 'center' },
  { label: '创建时间', prop: 'createTime', formatter: dateFormatter, minWidth: '180', align: 'center' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '150', align: 'center' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading,
  isPage: true,
  total,
  apiKey: 'mes-filterscheme',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await FilterSchemeApi.getFilterSchemePage(queryParams)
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
    await FilterSchemeApi.deleteFilterScheme(id)
    message.success(t('common.delSuccess'))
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
    const data = await FilterSchemeApi.exportFilterScheme(queryParams)
    download.excel(data, '筛选方案（APP端数据可见范围控制）.xls')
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