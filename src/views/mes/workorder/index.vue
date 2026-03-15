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
      <el-form-item label="工单编号（租户内唯一）" prop="orderNo">
        <el-input
          v-model="queryParams.orderNo"
          placeholder="请输入工单编号（租户内唯一）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="产品ID" prop="productId">
        <el-input
          v-model="queryParams.productId"
          placeholder="请输入产品ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="产品名称（快照，创建时固化）" prop="productName">
        <el-input
          v-model="queryParams.productName"
          placeholder="请输入产品名称（快照，创建时固化）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="产品编号（快照，创建时固化）" prop="productCode">
        <el-input
          v-model="queryParams.productCode"
          placeholder="请输入产品编号（快照，创建时固化）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工艺路线ID（快照来源，可为空）" prop="routeId">
        <el-input
          v-model="queryParams.routeId"
          placeholder="请输入工艺路线ID（快照来源，可为空）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工单状态：0未开始 1执行中 2已结束 3已取消" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择工单状态：0未开始 1执行中 2已结束 3已取消"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="计划数量" prop="planQty">
        <el-input
          v-model="queryParams.planQty"
          placeholder="请输入计划数量"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="累计良品数（报工汇总）" prop="goodQty">
        <el-input
          v-model="queryParams.goodQty"
          placeholder="请输入累计良品数（报工汇总）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="累计不良品数（报工汇总）" prop="defectQty">
        <el-input
          v-model="queryParams.defectQty"
          placeholder="请输入累计不良品数（报工汇总）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="计划开始时间" prop="planStart">
        <el-date-picker
          v-model="queryParams.planStart"
          value-format="YYYY-MM-DD"
          type="date"
          placeholder="选择计划开始时间"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="计划结束时间" prop="planEnd">
        <el-date-picker
          v-model="queryParams.planEnd"
          value-format="YYYY-MM-DD"
          type="date"
          placeholder="选择计划结束时间"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="实际开始时间（点击"开始"时自动填充）" prop="actualStart">
        <el-date-picker
          v-model="queryParams.actualStart"
          value-format="YYYY-MM-DD"
          type="date"
          placeholder="选择实际开始时间（点击"开始"时自动填充）"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="实际结束时间（点击"结束"时自动填充）" prop="actualEnd">
        <el-date-picker
          v-model="queryParams.actualEnd"
          value-format="YYYY-MM-DD"
          type="date"
          placeholder="选择实际结束时间（点击"结束"时自动填充）"
          clearable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="工单二维码图片OSS URL（异步生成）" prop="qrCodeUrl">
        <el-input
          v-model="queryParams.qrCodeUrl"
          placeholder="请输入工单二维码图片OSS URL（异步生成）"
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
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['mes:work-order:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:work-order:export']"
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
      <el-table-column label="工单编号（租户内唯一）" align="center" prop="orderNo" />
      <el-table-column label="产品ID" align="center" prop="productId" />
      <el-table-column label="产品名称（快照，创建时固化）" align="center" prop="productName" />
      <el-table-column label="产品编号（快照，创建时固化）" align="center" prop="productCode" />
      <el-table-column label="工艺路线ID（快照来源，可为空）" align="center" prop="routeId" />
      <el-table-column label="工单状态：0未开始 1执行中 2已结束 3已取消" align="center" prop="status" />
      <el-table-column label="计划数量" align="center" prop="planQty" />
      <el-table-column label="累计良品数（报工汇总）" align="center" prop="goodQty" />
      <el-table-column label="累计不良品数（报工汇总）" align="center" prop="defectQty" />
      <el-table-column
        label="计划开始时间"
        align="center"
        prop="planStart"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column
        label="计划结束时间"
        align="center"
        prop="planEnd"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column
        label="实际开始时间（点击"开始"时自动填充）"
        align="center"
        prop="actualStart"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column
        label="实际结束时间（点击"结束"时自动填充）"
        align="center"
        prop="actualEnd"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="工单二维码图片OSS URL（异步生成）" align="center" prop="qrCodeUrl" />
      <el-table-column label="自定义字段 JSON Map<String,Object>" align="center" prop="customFields" />
      <el-table-column label="备注" align="center" prop="remark" />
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
            v-hasPermi="['mes:work-order:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['mes:work-order:delete']"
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
  <WorkOrderForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { WorkOrderApi, WorkOrderVO } from '@/api/mes/workorder'
import WorkOrderForm from './WorkOrderForm.vue'

/** 生产工单 列表 */
defineOptions({ name: 'WorkOrder' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<WorkOrderVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  orderNo: undefined,
  productId: undefined,
  productName: undefined,
  productCode: undefined,
  routeId: undefined,
  status: undefined,
  planQty: undefined,
  goodQty: undefined,
  defectQty: undefined,
  planStart: undefined,
  planStart: [],
  planEnd: undefined,
  planEnd: [],
  actualStart: undefined,
  actualStart: [],
  actualEnd: undefined,
  actualEnd: [],
  qrCodeUrl: undefined,
  customFields: undefined,
  remark: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await WorkOrderApi.getWorkOrderPage(queryParams)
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
    await WorkOrderApi.deleteWorkOrder(id)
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
    const data = await WorkOrderApi.exportWorkOrder(queryParams)
    download.excel(data, '生产工单.xls')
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