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
      <el-form-item label="工序名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入工序名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="计价方式" prop="pricingType">
        <el-select
          v-model="queryParams.pricingType"
          placeholder="请选择计价方式：1计件 2计时 3混合"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="报工配比" prop="reportRatio">
        <el-input
          v-model="queryParams.reportRatio"
          placeholder="请输入报工数配比，默认1.00，如0.5表示报工2个等于良品1个"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="报工用户" prop="allowedUsers">
        <el-input
          v-model="queryParams.allowedUsers"
          placeholder="请输入报工权限用户ID列表 JSON Array<Long>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="不良品项" prop="defectItemIds">
        <el-input
          v-model="queryParams.defectItemIds"
          placeholder="请输入关联不良品项ID列表 JSON Array<Long>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="采集字段" prop="collectFields">
        <el-input
          v-model="queryParams.collectFields"
          placeholder="请输入采集数据字段配置 JSON Array<CollectFieldVO>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="指导图片" prop="guideImages">
        <el-input
          v-model="queryParams.guideImages"
          placeholder="请输入作业指导图片URL列表 JSON Array<String>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="queryParams.remark"
          placeholder="请输入备注"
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
          v-hasPermi="['mes:procedure:create']"
        />
        <ql-button
          :btnType="'export'"
          :showType="'info'"
          :plain="true"
          :text="'导出'"
          @handle-click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:procedure:export']"
        />
      </template>
      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['mes:procedure:update']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['mes:procedure:delete']"
        />
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <ProcedureForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { ProcedureApi, ProcedureVO } from '@/api/mes/procedure'
import ProcedureForm from './ProcedureForm.vue'

/** 工序定义 列表 */
defineOptions({ name: 'Procedure' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref<ProcedureVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总条数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  pricingType: undefined,
  reportRatio: undefined,
  allowedUsers: undefined,
  defectItemIds: undefined,
  collectFields: undefined,
  guideContent: undefined,
  guideImages: undefined,
  remark: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 列表显示列
const tableColumn = ref([
  { label: '主键ID', prop: 'id', minWidth: '100' },
  { label: '工序名称', prop: 'name', minWidth: '150' },
  { label: '计价方式', prop: 'pricingType', minWidth: '100' },
  { label: '报工数配比', prop: 'reportRatio', minWidth: '120' },
  { label: '备注', prop: 'remark', minWidth: '200' },
  { label: '创建时间', prop: 'createTime', formatter: dateFormatter, minWidth: '180' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '180' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading,
  isPage: true,
  total,
  apiKey: 'mes-procedure',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ProcedureApi.getProcedurePage(queryParams)
    tableData.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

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
    await ProcedureApi.deleteProcedure(id)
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
    const data = await ProcedureApi.exportProcedure(queryParams)
    download.excel(data, '工序定义.xls')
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