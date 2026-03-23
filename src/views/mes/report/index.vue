<template>
  <ContentWrap>
    <el-tabs v-model="active">
      <el-tab-pane label="产量统计" name="prod">
        <el-form :inline="true" class="-mb-8px">
          <el-form-item label="时间">
            <el-date-picker
              v-model="prodRange"
              type="datetimerange"
              value-format="YYYY-MM-DD HH:mm:ss"
              range-separator="至"
              start-placeholder="开始"
              end-placeholder="结束"
            />
          </el-form-item>
          <el-form-item label="维度">
            <el-select v-model="prod.bizDimension" class="!w-200px">
              <el-option label="按成品" value="by_product" />
              <el-option label="按工序+成品" value="by_procedure_product" />
            </el-select>
          </el-form-item>
          <el-form-item label="粒度">
            <el-select v-model="prod.timeGranularity" class="!w-120px">
              <el-option label="日" value="day" />
              <el-option label="周" value="week" />
              <el-option label="月" value="month" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadProd">查询</el-button>
          </el-form-item>
        </el-form>
        <el-table v-loading="prodLoading" :data="prodList" border size="small">
          <el-table-column prop="period" label="周期" width="120" />
          <el-table-column prop="productCode" label="产品编号" min-width="110" />
          <el-table-column prop="productName" label="产品名称" min-width="140" />
          <el-table-column prop="procedureName" label="工序" min-width="100" />
          <el-table-column prop="totalGoodQty" label="良品合计" width="110" />
        </el-table>
        <Pagination
          :total="prodTotal"
          v-model:page="prod.pageNo"
          v-model:limit="prod.pageSize"
          @pagination="loadProd"
        />
      </el-tab-pane>

      <el-tab-pane label="员工绩效" name="emp">
        <el-form :inline="true">
          <el-form-item label="时间">
            <el-date-picker
              v-model="empRange"
              type="datetimerange"
              value-format="YYYY-MM-DD HH:mm:ss"
              range-separator="至"
              start-placeholder="开始"
              end-placeholder="结束"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadEmp">查询</el-button>
          </el-form-item>
        </el-form>
        <el-table v-loading="empLoading" :data="empList" border size="small">
          <el-table-column prop="userName" label="员工" width="100" />
          <el-table-column prop="procedureName" label="工序" min-width="120" />
          <el-table-column prop="totalGoodQty" label="良品" width="90" />
          <el-table-column prop="totalDefectQty" label="不良" width="90" />
          <el-table-column prop="reportCount" label="报工次数" width="100" />
          <el-table-column prop="passRatePercent" label="良品率%" width="100" />
          <el-table-column prop="totalWorkHours" label="工时(h)" width="100" />
          <el-table-column prop="actualQtyPerHour" label="时产" width="90" />
        </el-table>
        <Pagination
          :total="empTotal"
          v-model:page="emp.pageNo"
          v-model:limit="emp.pageSize"
          @pagination="loadEmp"
        />
      </el-tab-pane>

      <el-tab-pane label="工资报表" name="wage">
        <el-form :inline="true">
          <el-form-item label="时间">
            <el-date-picker
              v-model="wageRange"
              type="datetimerange"
              value-format="YYYY-MM-DD HH:mm:ss"
              range-separator="至"
              start-placeholder="开始"
              end-placeholder="结束"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadWage">查询</el-button>
          </el-form-item>
        </el-form>
        <el-table v-loading="wageLoading" :data="wageList" border size="small">
          <el-table-column prop="userName" label="员工" width="120" />
          <el-table-column prop="totalGoodQty" label="良品" width="100" />
          <el-table-column prop="totalWorkHours" label="工时(h)" width="100" />
          <el-table-column prop="reportCount" label="报工次数" width="100" />
          <el-table-column prop="totalWage" label="工资合计" width="120" />
        </el-table>
        <Pagination
          :total="wageTotal"
          v-model:page="wage.pageNo"
          v-model:limit="wage.pageSize"
          @pagination="loadWage"
        />
      </el-tab-pane>

      <el-tab-pane label="不良分布" name="defect">
        <el-form :inline="true">
          <el-form-item label="时间">
            <el-date-picker
              v-model="defectRange"
              type="datetimerange"
              value-format="YYYY-MM-DD HH:mm:ss"
              range-separator="至"
              start-placeholder="开始"
              end-placeholder="结束"
            />
          </el-form-item>
          <el-form-item label="粒度">
            <el-select v-model="defect.timeGranularity" class="!w-120px">
              <el-option label="日" value="day" />
              <el-option label="周" value="week" />
              <el-option label="月" value="month" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadDefect">查询</el-button>
          </el-form-item>
        </el-form>
        <el-table v-loading="defectLoading" :data="defectList" border size="small">
          <el-table-column prop="period" label="周期" width="140" />
          <el-table-column prop="totalDefectQty" label="不良合计" width="120" />
          <el-table-column prop="percentage" label="占比%" width="100" />
        </el-table>
      </el-tab-pane>

      <el-tab-pane label="生产报表" name="record">
        <el-form :inline="true">
          <el-form-item label="子类型">
            <el-select v-model="rec.subType" class="!w-140px">
              <el-option label="全部(可配时间)" value="all" />
              <el-option label="今日" value="today" />
              <el-option label="本月" value="month" />
            </el-select>
          </el-form-item>
          <el-form-item v-if="rec.subType === 'all'" label="时间">
            <el-date-picker
              v-model="recRange"
              type="datetimerange"
              value-format="YYYY-MM-DD HH:mm:ss"
              range-separator="至"
              start-placeholder="开始"
              end-placeholder="结束"
            />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadRec">查询</el-button>
          </el-form-item>
        </el-form>
        <el-table v-loading="recLoading" :data="recList" border size="small">
          <el-table-column prop="reportTime" label="报工时间" min-width="160" />
          <el-table-column prop="orderNo" label="工单号" min-width="120" />
          <el-table-column prop="productName" label="产品" min-width="120" />
          <el-table-column prop="procedureName" label="工序" min-width="100" />
          <el-table-column prop="userName" label="员工" width="100" />
          <el-table-column prop="goodQty" label="良品" width="80" />
          <el-table-column prop="defectQty" label="不良" width="80" />
          <el-table-column prop="wageAmount" label="工资" width="90" />
          <el-table-column prop="approveStatus" label="审批" width="80">
            <template #default="{ row }">
              {{ row.approveStatus === 1 ? '通过' : row.approveStatus === 2 ? '驳回' : '待审' }}
            </template>
          </el-table-column>
        </el-table>
        <Pagination
          :total="recTotal"
          v-model:page="rec.pageNo"
          v-model:limit="rec.pageSize"
          @pagination="loadRec"
        />
      </el-tab-pane>

      <el-tab-pane label="在制品" name="wip">
        <el-form :inline="true">
          <el-form-item label="工单号">
            <el-input v-model="wip.workOrderNo" clearable class="!w-160px" />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" @click="loadWip">查询</el-button>
          </el-form-item>
        </el-form>
        <el-table v-loading="wipLoading" :data="wipList" border size="small">
          <el-table-column prop="orderNo" label="工单号" min-width="120" />
          <el-table-column prop="productName" label="产品" min-width="140" />
          <el-table-column prop="planQty" label="计划" width="80" />
          <el-table-column prop="goodQty" label="良品" width="80" />
          <el-table-column prop="status" label="状态" width="80">
            <template #default="{ row }">
              {{ row.status === 0 ? '未开始' : row.status === 1 ? '执行中' : row.status === 2 ? '结束' : row.status }}
            </template>
          </el-table-column>
          <el-table-column label="工序进度" min-width="220">
            <template #default="{ row }">
              <span v-for="(t, i) in row.tasks || []" :key="i" class="mr-8px">
                {{ t.procedureName }}:{{ t.goodQty ?? 0 }}
              </span>
            </template>
          </el-table-column>
        </el-table>
        <Pagination
          :total="wipTotal"
          v-model:page="wip.pageNo"
          v-model:limit="wip.pageSize"
          @pagination="loadWip"
        />
      </el-tab-pane>
    </el-tabs>
  </ContentWrap>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import * as ReportApi from '@/api/mes/report'

defineOptions({ name: 'MesReport' })

const active = ref('prod')

function defaultRange() {
  const end = dayjs().endOf('day').format('YYYY-MM-DD HH:mm:ss')
  const start = dayjs().subtract(6, 'day').startOf('day').format('YYYY-MM-DD HH:mm:ss')
  return [start, end] as [string, string]
}

const prodRange = ref<[string, string]>(defaultRange())
const prod = reactive({
  pageNo: 1,
  pageSize: 10,
  bizDimension: 'by_product',
  timeGranularity: 'day'
})
const prodList = ref<any[]>([])
const prodTotal = ref(0)
const prodLoading = ref(false)

const loadProd = async () => {
  if (!prodRange.value?.[0]) return
  prodLoading.value = true
  try {
    const data = await ReportApi.getProductionStatPage({
      ...prod,
      createTime: prodRange.value
    })
    prodList.value = data.list || []
    prodTotal.value = data.total || 0
  } finally {
    prodLoading.value = false
  }
}

const empRange = ref<[string, string]>(defaultRange())
const emp = reactive({ pageNo: 1, pageSize: 10 })
const empList = ref<any[]>([])
const empTotal = ref(0)
const empLoading = ref(false)

const loadEmp = async () => {
  if (!empRange.value?.[0]) return
  empLoading.value = true
  try {
    const data = await ReportApi.getEmployeePerformancePage({
      ...emp,
      createTime: empRange.value
    })
    empList.value = data.list || []
    empTotal.value = data.total || 0
  } finally {
    empLoading.value = false
  }
}

const wageRange = ref<[string, string]>(defaultRange())
const wage = reactive({ pageNo: 1, pageSize: 10 })
const wageList = ref<any[]>([])
const wageTotal = ref(0)
const wageLoading = ref(false)

const loadWage = async () => {
  if (!wageRange.value?.[0]) return
  wageLoading.value = true
  try {
    const data = await ReportApi.getWageReportPage({
      ...wage,
      createTime: wageRange.value
    })
    wageList.value = data.list || []
    wageTotal.value = data.total || 0
  } finally {
    wageLoading.value = false
  }
}

const defectRange = ref<[string, string]>(defaultRange())
const defect = reactive({ timeGranularity: 'day' })
const defectList = ref<any[]>([])
const defectLoading = ref(false)

const loadDefect = async () => {
  if (!defectRange.value?.[0]) return
  defectLoading.value = true
  try {
    defectList.value = await ReportApi.getDefectDistribution({
      createTime: defectRange.value,
      timeGranularity: defect.timeGranularity
    })
  } finally {
    defectLoading.value = false
  }
}

const recRange = ref<[string, string]>(defaultRange())
const rec = reactive({ pageNo: 1, pageSize: 10, subType: 'all' })
const recList = ref<any[]>([])
const recTotal = ref(0)
const recLoading = ref(false)

const loadRec = async () => {
  recLoading.value = true
  try {
    const params: any = { ...rec }
    if (rec.subType === 'all' && recRange.value?.[0]) {
      params.createTime = recRange.value
    }
    const data = await ReportApi.getProductionRecordPage(params)
    recList.value = data.list || []
    recTotal.value = data.total || 0
  } finally {
    recLoading.value = false
  }
}

const wip = reactive({ pageNo: 1, pageSize: 10, workOrderNo: undefined as string | undefined })
const wipList = ref<any[]>([])
const wipTotal = ref(0)
const wipLoading = ref(false)

const loadWip = async () => {
  wipLoading.value = true
  try {
    const data = await ReportApi.getWipReportPage({ ...wip })
    wipList.value = data.list || []
    wipTotal.value = data.total || 0
  } finally {
    wipLoading.value = false
  }
}

watch(active, (n) => {
  if (n === 'prod' && !prodList.value.length) loadProd()
  if (n === 'emp' && !empList.value.length) loadEmp()
  if (n === 'wage' && !wageList.value.length) loadWage()
  if (n === 'defect' && !defectList.value.length) loadDefect()
  if (n === 'record' && !recList.value.length) loadRec()
  if (n === 'wip' && !wipList.value.length) loadWip()
})

onMounted(() => {
  loadProd()
})
</script>
