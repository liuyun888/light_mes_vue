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
      <el-form-item label="任务ID，关联 mes_task.id" prop="taskId">
        <el-input
          v-model="queryParams.taskId"
          placeholder="请输入任务ID，关联 mes_task.id"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工单ID（冗余，加速查询）" prop="workOrderId">
        <el-input
          v-model="queryParams.workOrderId"
          placeholder="请输入工单ID（冗余，加速查询）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工序ID（冗余）" prop="procedureId">
        <el-input
          v-model="queryParams.procedureId"
          placeholder="请输入工序ID（冗余）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工序名称（快照）" prop="procedureName">
        <el-input
          v-model="queryParams.procedureName"
          placeholder="请输入工序名称（快照）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="报工人用户ID" prop="userId">
        <el-input
          v-model="queryParams.userId"
          placeholder="请输入报工人用户ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="报工人姓名（快照）" prop="userName">
        <el-input
          v-model="queryParams.userName"
          placeholder="请输入报工人姓名（快照）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="计价方式：1计件 2计时 3混合" prop="pricingType">
        <el-select
          v-model="queryParams.pricingType"
          placeholder="请选择计价方式：1计件 2计时 3混合"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="原始报工数（工人填写，配比换算前）" prop="reportQty">
        <el-input
          v-model="queryParams.reportQty"
          placeholder="请输入原始报工数（工人填写，配比换算前）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="良品数（= report_qty × report_ratio）" prop="goodQty">
        <el-input
          v-model="queryParams.goodQty"
          placeholder="请输入良品数（= report_qty × report_ratio）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="不良品数" prop="defectQty">
        <el-input
          v-model="queryParams.defectQty"
          placeholder="请输入不良品数"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="不良品明细 JSON Array<{itemId,itemName,qty}>" prop="defectDetail">
        <el-input
          v-model="queryParams.defectDetail"
          placeholder="请输入不良品明细 JSON Array<{itemId,itemName,qty}>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="报工开始时间（计时工序必填）" prop="startTime">
        <el-date-picker
          v-model="queryParams.startTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item label="报工结束时间（计时工序必填）" prop="endTime">
        <el-date-picker
          v-model="queryParams.endTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item label="实际工作时长（分钟，由开始/结束时间自动计算）" prop="workMinutes">
        <el-input
          v-model="queryParams.workMinutes"
          placeholder="请输入实际工作时长（分钟，由开始/结束时间自动计算）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="计算所得工资（元）" prop="wageAmount">
        <el-input
          v-model="queryParams.wageAmount"
          placeholder="请输入计算所得工资（元）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="报工照片OSS URL列表 JSON Array<String>（最多10张）" prop="photos">
        <el-input
          v-model="queryParams.photos"
          placeholder="请输入报工照片OSS URL列表 JSON Array<String>（最多10张）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="采集数据 JSON Map<String,Object>（工序配置的采集字段值）" prop="collectData">
        <el-input
          v-model="queryParams.collectData"
          placeholder="请输入采集数据 JSON Map<String,Object>（工序配置的采集字段值）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="自定义字段 JSON Map<String,Object>" prop="customFields">
        <el-input
          v-model="queryParams.customFields"
          placeholder="请输入自定义字段 JSON Map<String,Object>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="审批状态：0待审批 1已通过 2已驳回" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择审批状态：0待审批 1已通过 2已驳回"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="审批人用户ID" prop="approveUserId">
        <el-input
          v-model="queryParams.approveUserId"
          placeholder="请输入审批人用户ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="审批时间" prop="approveTime">
        <el-date-picker
          v-model="queryParams.approveTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item label="审批备注（驳回原因）" prop="approveRemark">
        <el-input
          v-model="queryParams.approveRemark"
          placeholder="请输入审批备注（驳回原因）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="报工备注" prop="remark">
        <el-input
          v-model="queryParams.remark"
          placeholder="请输入报工备注"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="创建时间（提交时间）" prop="createTime">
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
          v-hasPermi="['mes:record:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:record:export']"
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
      <el-table-column label="任务ID，关联 mes_task.id" align="center" prop="taskId" />
      <el-table-column label="工单ID（冗余，加速查询）" align="center" prop="workOrderId" />
      <el-table-column label="工序ID（冗余）" align="center" prop="procedureId" />
      <el-table-column label="工序名称（快照）" align="center" prop="procedureName" />
      <el-table-column label="报工人用户ID" align="center" prop="userId" />
      <el-table-column label="报工人姓名（快照）" align="center" prop="userName" />
      <el-table-column label="计价方式：1计件 2计时 3混合" align="center" prop="pricingType" />
      <el-table-column label="原始报工数（工人填写，配比换算前）" align="center" prop="reportQty" />
      <el-table-column label="良品数（= report_qty × report_ratio）" align="center" prop="goodQty" />
      <el-table-column label="不良品数" align="center" prop="defectQty" />
      <el-table-column label="不良品明细 JSON Array<{itemId,itemName,qty}>" align="center" prop="defectDetail" />
      <el-table-column
        label="报工开始时间（计时工序必填）"
        align="center"
        prop="startTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column
        label="报工结束时间（计时工序必填）"
        align="center"
        prop="endTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="实际工作时长（分钟，由开始/结束时间自动计算）" align="center" prop="workMinutes" />
      <el-table-column label="计算所得工资（元）" align="center" prop="wageAmount" />
      <el-table-column label="报工照片OSS URL列表 JSON Array<String>（最多10张）" align="center" prop="photos" />
      <el-table-column label="采集数据 JSON Map<String,Object>（工序配置的采集字段值）" align="center" prop="collectData" />
      <el-table-column label="自定义字段 JSON Map<String,Object>" align="center" prop="customFields" />
      <el-table-column label="审批状态：0待审批 1已通过 2已驳回" align="center" prop="status" />
      <el-table-column label="审批人用户ID" align="center" prop="approveUserId" />
      <el-table-column
        label="审批时间"
        align="center"
        prop="approveTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="审批备注（驳回原因）" align="center" prop="approveRemark" />
      <el-table-column label="报工备注" align="center" prop="remark" />
      <el-table-column
        label="创建时间（提交时间）"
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
            v-hasPermi="['mes:record:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['mes:record:delete']"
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
  <RecordForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { RecordApi, RecordVO } from '@/api/mes/record'
import RecordForm from './RecordForm.vue'

/** 报工记录 列表 */
defineOptions({ name: 'Record' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<RecordVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  taskId: undefined,
  workOrderId: undefined,
  procedureId: undefined,
  procedureName: undefined,
  userId: undefined,
  userName: undefined,
  pricingType: undefined,
  reportQty: undefined,
  goodQty: undefined,
  defectQty: undefined,
  defectDetail: undefined,
  startTime: [],
  endTime: [],
  workMinutes: undefined,
  wageAmount: undefined,
  photos: undefined,
  collectData: undefined,
  customFields: undefined,
  status: undefined,
  approveUserId: undefined,
  approveTime: [],
  approveRemark: undefined,
  remark: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await RecordApi.getRecordPage(queryParams)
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
    await RecordApi.deleteRecord(id)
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
    const data = await RecordApi.exportRecord(queryParams)
    download.excel(data, '报工记录.xls')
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