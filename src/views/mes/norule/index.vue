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
      <el-form-item label="业务类型：work_order / inbound / outbound / product等" prop="bizType">
        <el-select
          v-model="queryParams.bizType"
          placeholder="请选择业务类型：work_order / inbound / outbound / product等"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="编号前缀，如 WO / IN / OUT" prop="prefix">
        <el-input
          v-model="queryParams.prefix"
          placeholder="请输入编号前缀，如 WO / IN / OUT"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="是否包含日期：0否 1是" prop="hasDate">
        <el-select
          v-model="queryParams.hasDate"
          placeholder="请选择是否包含日期：0否 1是"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="日期格式，如 yyyyMMdd / yyyyMM" prop="dateFormat">
        <el-input
          v-model="queryParams.dateFormat"
          placeholder="请输入日期格式，如 yyyyMMdd / yyyyMM"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="流水号长度（4位=0001-9999）" prop="seqLength">
        <el-input
          v-model="queryParams.seqLength"
          placeholder="请输入流水号长度（4位=0001-9999）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="流水号重置周期：daily（每日）/ monthly（每月）/ never（永不）" prop="seqReset">
        <el-input
          v-model="queryParams.seqReset"
          placeholder="请输入流水号重置周期：daily（每日）/ monthly（每月）/ never（永不）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="预览示例（展示用，系统自动计算填充）" prop="preview">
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
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['mes:no-rule:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:no-rule:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="主键ID" align="center" prop="id" />
      <el-table-column label="业务类型：work_order / inbound / outbound / product等" align="center" prop="bizType" />
      <el-table-column label="编号前缀，如 WO / IN / OUT" align="center" prop="prefix" />
      <el-table-column label="是否包含日期：0否 1是" align="center" prop="hasDate" />
      <el-table-column label="日期格式，如 yyyyMMdd / yyyyMM" align="center" prop="dateFormat" />
      <el-table-column label="流水号长度（4位=0001-9999）" align="center" prop="seqLength" />
      <el-table-column label="流水号重置周期：daily（每日）/ monthly（每月）/ never（永不）" align="center" prop="seqReset" />
      <el-table-column label="预览示例（展示用，系统自动计算填充）" align="center" prop="preview" />
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="操作" align="center" min-width="120px">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['mes:no-rule:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['mes:no-rule:delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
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
const list = ref<NoRuleVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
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

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await NoRuleApi.getNoRulePage(queryParams)
    list.value = data.list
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