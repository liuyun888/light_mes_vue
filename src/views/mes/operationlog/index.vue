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
      <el-form-item label="业务类型：1工单 2任务 3报工 4入库 5出库" prop="bizType">
        <el-select
          v-model="queryParams.bizType"
          placeholder="请选择业务类型：1工单 2任务 3报工 4入库 5出库"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="业务对象ID" prop="bizId">
        <el-input
          v-model="queryParams.bizId"
          placeholder="请输入业务对象ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="业务对象编号（快照，如工单编号）" prop="bizNo">
        <el-input
          v-model="queryParams.bizNo"
          placeholder="请输入业务对象编号（快照，如工单编号）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="操作类型：CREATE/UPDATE/DELETE/START/FINISH/CANCEL/APPROVE/REJECT等" prop="opType">
        <el-select
          v-model="queryParams.opType"
          placeholder="请选择操作类型：CREATE/UPDATE/DELETE/START/FINISH/CANCEL/APPROVE/REJECT等"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="操作人用户ID" prop="opUserId">
        <el-input
          v-model="queryParams.opUserId"
          placeholder="请输入操作人用户ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="操作人姓名（快照）" prop="opUserName">
        <el-input
          v-model="queryParams.opUserName"
          placeholder="请输入操作人姓名（快照）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="操作时间" prop="opTime">
        <el-date-picker
          v-model="queryParams.opTime"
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
          v-hasPermi="['mes:operation-log:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:operation-log:export']"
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
      <el-table-column label="业务类型：1工单 2任务 3报工 4入库 5出库" align="center" prop="bizType" />
      <el-table-column label="业务对象ID" align="center" prop="bizId" />
      <el-table-column label="业务对象编号（快照，如工单编号）" align="center" prop="bizNo" />
      <el-table-column label="操作类型：CREATE/UPDATE/DELETE/START/FINISH/CANCEL/APPROVE/REJECT等" align="center" prop="opType" />
      <el-table-column label="操作人用户ID" align="center" prop="opUserId" />
      <el-table-column label="操作人姓名（快照）" align="center" prop="opUserName" />
      <el-table-column
        label="操作时间"
        align="center"
        prop="opTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="操作内容描述（变更前后对比JSON）" align="center" prop="opContent" />
      <el-table-column label="操作" align="center" min-width="120px">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['mes:operation-log:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['mes:operation-log:delete']"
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
  <OperationLogForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { OperationLogApi, OperationLogVO } from '@/api/mes/operationlog'
import OperationLogForm from './OperationLogForm.vue'

/** 操作日志（工单/任务/报工/库存变更记录） 列表 */
defineOptions({ name: 'OperationLog' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<OperationLogVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  bizType: undefined,
  bizId: undefined,
  bizNo: undefined,
  opType: undefined,
  opUserId: undefined,
  opUserName: undefined,
  opTime: [],
  opContent: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await OperationLogApi.getOperationLogPage(queryParams)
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
    await OperationLogApi.deleteOperationLog(id)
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
    const data = await OperationLogApi.exportOperationLog(queryParams)
    download.excel(data, '操作日志（工单/任务/报工/库存变更记录）.xls')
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