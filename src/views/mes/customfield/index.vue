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
          placeholder="请选择业务类型：1产品 2工序 3工单 4报工 5用户"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="字段Key" prop="fieldKey">
        <el-input
          v-model="queryParams.fieldKey"
          placeholder="请输入字段Key（英文，同租户同bizType下唯一，代码引用用）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="字段名称" prop="fieldName">
        <el-input
          v-model="queryParams.fieldName"
          placeholder="请输入字段显示名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="字段类型" prop="fieldType">
        <el-select
          v-model="queryParams.fieldType"
          placeholder="请选择字段类型：1文本 2数字 3时间 4拍照 5单选 6复选 7公式 8关联对象 9关联属性"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="是否必填" prop="required">
        <el-select
          v-model="queryParams.required"
          placeholder="请选择是否必填：0否 1是"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="选项列表" prop="options">
        <el-input
          v-model="queryParams.options"
          placeholder="请输入选项列表（type=5/6时必填）JSON Array<String>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="公式表达式" prop="formula">
        <el-input
          v-model="queryParams.formula"
          placeholder="请输入公式表达式（type=7时填写）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="关联对象类型" prop="refBizType">
        <el-select
          v-model="queryParams.refBizType"
          placeholder="请选择关联对象业务类型（type=8时必填）"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="关联字段Key" prop="refField">
        <el-input
          v-model="queryParams.refField"
          placeholder="请输入关联属性字段Key（type=9时必填）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="显示排序" prop="sort">
        <el-input
          v-model="queryParams.sort"
          placeholder="请输入显示排序"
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
          v-hasPermi="['mes:custom-field:create']"
        />
        <ql-button
          :btnType="'export'"
          :showType="'info'"
          :plain="true"
          :text="'导出'"
          @handle-click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:custom-field:export']"
        />
      </template>
      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['mes:custom-field:update']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'danger'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['mes:custom-field:delete']"
        />
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <CustomFieldForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { CustomFieldApi, CustomFieldVO } from '@/api/mes/customfield'
import CustomFieldForm from './CustomFieldForm.vue'

/** 自定义字段配置（各模块扩展字段定义） 列表 */
defineOptions({ name: 'CustomField' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref<CustomFieldVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总条数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  bizType: undefined,
  fieldKey: undefined,
  fieldName: undefined,
  fieldType: undefined,
  required: undefined,
  options: undefined,
  formula: undefined,
  refBizType: undefined,
  refField: undefined,
  sort: undefined,
  remark: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 列表显示列
const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '80', align: 'center' },
  { label: '业务类型', prop: 'bizType', minWidth: '120', align: 'center' },
  { label: '字段Key', prop: 'fieldKey', minWidth: '140', align: 'center' },
  { label: '字段名称', prop: 'fieldName', minWidth: '140', align: 'center' },
  { label: '字段类型', prop: 'fieldType', minWidth: '140', align: 'center' },
  { label: '是否必填', prop: 'required', minWidth: '100', align: 'center' },
  { label: '选项列表', prop: 'options', minWidth: '180', align: 'center' },
  { label: '公式表达式', prop: 'formula', minWidth: '160', align: 'center' },
  { label: '关联对象类型', prop: 'refBizType', minWidth: '140', align: 'center' },
  { label: '关联字段Key', prop: 'refField', minWidth: '140', align: 'center' },
  { label: '显示排序', prop: 'sort', minWidth: '100', align: 'center' },
  { label: '备注', prop: 'remark', minWidth: '180', align: 'center' },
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
  apiKey: 'mes-customfield',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await CustomFieldApi.getCustomFieldPage(queryParams)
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
    await CustomFieldApi.deleteCustomField(id)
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
    const data = await CustomFieldApi.exportCustomField(queryParams)
    download.excel(data, '自定义字段配置（各模块扩展字段定义）.xls')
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