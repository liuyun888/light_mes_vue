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
      <el-form-item label="业务类型" prop="bizType">
        <el-select
          v-model="queryParams.bizType"
          placeholder="请选择业务类型：work_order / inbound / outbound / product等"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="编号前缀" prop="prefix">
        <el-input
          v-model="queryParams.prefix"
          placeholder="请输入编号前缀，如 WO / IN / OUT"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="是否含日期" prop="hasDate">
        <el-select
          v-model="queryParams.hasDate"
          placeholder="请选择是否包含日期：0否 1是"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="日期格式" prop="dateFormat">
        <el-input
          v-model="queryParams.dateFormat"
          placeholder="请输入日期格式，如 yyyyMMdd / yyyyMM"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="流水位数" prop="seqLength">
        <el-input
          v-model="queryParams.seqLength"
          placeholder="请输入流水号长度（4位=0001-9999）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="重置周期" prop="seqReset">
        <el-input
          v-model="queryParams.seqReset"
          placeholder="请输入流水号重置周期：daily（每日）/ monthly（每月）/ never（永不）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="预览示例" prop="preview">
        <el-input
          v-model="queryParams.preview"
          placeholder="请输入预览示例（展示用，系统自动计算填充）"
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
          v-hasPermi="['mes:no-rule:create']"
        />
        <ql-button
          :btnType="'export'"
          :showType="'info'"
          :plain="true"
          :text="'导出'"
          @handle-click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:no-rule:export']"
        />
      </template>
      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['mes:no-rule:update']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'danger'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['mes:no-rule:delete']"
        />
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <NoRuleForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { NoRuleApi, NoRuleVO } from '@/api/mes/norule'
import NoRuleForm from './NoRuleForm.vue'

/** 编号规则配置 列表 */
defineOptions({ name: 'NoRule' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref<NoRuleVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总条数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  bizType: undefined,
  prefix: undefined,
  hasDate: [],
  dateFormat: undefined,
  seqLength: undefined,
  seqReset: undefined,
  preview: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 列表显示列
const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '80', align: 'center' },
  { label: '业务类型', prop: 'bizType', minWidth: '120', align: 'center' },
  { label: '编号前缀', prop: 'prefix', minWidth: '120', align: 'center' },
  { label: '是否含日期', prop: 'hasDate', minWidth: '100', align: 'center' },
  { label: '日期格式', prop: 'dateFormat', minWidth: '120', align: 'center' },
  { label: '流水位数', prop: 'seqLength', minWidth: '100', align: 'center' },
  { label: '重置周期', prop: 'seqReset', minWidth: '120', align: 'center' },
  { label: '预览示例', prop: 'preview', minWidth: '160', align: 'center' },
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
  apiKey: 'mes-norule',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await NoRuleApi.getNoRulePage(queryParams)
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
    await NoRuleApi.deleteNoRule(id)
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
    const data = await NoRuleApi.exportNoRule(queryParams)
    download.excel(data, '编号规则配置.xls')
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