<template>
  <ContentWrap>
    <div class="mb-16px flex flex-wrap gap-12px items-center">
      <span class="text-14px text-gray-600">任务进展时间：</span>
      <el-radio-group v-model="taskRange" @change="reloadHome">
        <el-radio-button :value="'today'">今日</el-radio-button>
        <el-radio-button :value="'yesterday'">昨日</el-radio-button>
        <el-radio-button :value="'month'">本月</el-radio-button>
      </el-radio-group>
      <el-checkbox v-model="includeNotStart" @change="reloadHome">含未开始任务</el-checkbox>
      <el-button type="primary" @click="reloadAll">刷新</el-button>
    </div>

    <el-row :gutter="16" class="mb-16px">
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover">
          <div class="stat-label">今日报工条数</div>
          <div class="stat-value">{{ perf?.todayReportCount ?? '-' }}</div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover">
          <div class="stat-label">今日良品</div>
          <div class="stat-value">{{ perf?.todayGoodQty ?? '-' }}</div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover">
          <div class="stat-label">今日不良率%</div>
          <div class="stat-value">{{ perf?.todayDefectRatePercent ?? '-' }}</div>
        </el-card>
      </el-col>
      <el-col :xs="12" :sm="6">
        <el-card shadow="hover">
          <div class="stat-label">执行中工单</div>
          <div class="stat-value">{{ perf?.processingWorkOrderCount ?? '-' }}</div>
        </el-card>
      </el-col>
    </el-row>

    <el-row :gutter="16">
      <el-col :md="14" :xs="24">
        <el-card header="工序任务进展（首页预览最多10条，详见下方完整请求）" shadow="never">
          <el-table :data="home?.taskProgress || []" size="small" border>
            <el-table-column prop="procedureName" label="工序" min-width="120" />
            <el-table-column prop="taskCount" label="任务数" width="90" />
            <el-table-column prop="planQty" label="计划" width="100" />
            <el-table-column prop="goodQty" label="良品" width="100" />
            <el-table-column prop="defectQty" label="不良" width="100" />
          </el-table>
        </el-card>
      </el-col>
      <el-col :md="10" :xs="24" class="mt-16px md:mt-0">
        <el-card header="工单 Tab 数量" shadow="never">
          <div class="tab-counts">
            <div v-for="row in tabCountRows" :key="row.k" class="tab-count-row">
              <span>{{ row.label }}</span>
              <el-tag>{{ tabCounts?.[row.k] ?? 0 }}</el-tag>
            </div>
          </div>
        </el-card>
      </el-col>
    </el-row>

    <el-card class="mt-16px" header="生产实时播报" shadow="never">
      <el-timeline>
        <el-timeline-item
          v-for="(b, i) in home?.realtimeBroadcast || []"
          :key="i"
          :timestamp="formatTime(b.createTime)"
          placement="top"
        >
          {{ b.displayText }}
        </el-timeline-item>
      </el-timeline>
    </el-card>

    <el-card class="mt-16px" header="工单进度" shadow="never">
      <el-tabs v-model="viewType">
        <el-tab-pane label="未开始" name="not_start" />
        <el-tab-pane label="执行中" name="processing" />
        <el-tab-pane label="3日内到期" name="due_3days" />
        <el-tab-pane label="已超期" name="overdue" />
        <el-tab-pane label="本月延期完工" name="overdue_done" />
        <el-tab-pane label="今日完工" name="today_done" />
        <el-tab-pane label="本月完工" name="month_done" />
      </el-tabs>
      <el-table v-loading="woLoading" :data="woList" size="small" border class="mt-12px">
        <el-table-column prop="orderNo" label="工单号" min-width="120" />
        <el-table-column prop="productName" label="产品" min-width="140" />
        <el-table-column prop="planQty" label="计划" width="90" />
        <el-table-column prop="goodQty" label="良品" width="90" />
        <el-table-column prop="progressPercent" label="进度%" width="90" />
        <el-table-column prop="status" label="状态" width="80">
          <template #default="{ row }">
            {{ statusText(row.status) }}
          </template>
        </el-table-column>
        <el-table-column prop="planEnd" label="计划结束" min-width="160">
          <template #default="{ row }">
            {{ formatTime(row.planEnd) }}
          </template>
        </el-table-column>
        <el-table-column prop="isOverdue" label="超期" width="70">
          <template #default="{ row }">
            <el-tag v-if="row.isOverdue" type="danger" size="small">是</el-tag>
            <span v-else>-</span>
          </template>
        </el-table-column>
      </el-table>
      <Pagination
        :total="woTotal"
        v-model:page="woQuery.pageNo"
        v-model:limit="woQuery.pageSize"
        @pagination="loadWoPage"
      />
    </el-card>
  </ContentWrap>
</template>

<script setup lang="ts">
import dayjs from 'dayjs'
import * as DashboardApi from '@/api/mes/dashboard'

defineOptions({ name: 'MesDashboard' })

const taskRange = ref('today')
const includeNotStart = ref(false)
const home = ref<any>(null)
const perf = computed(() => home.value?.performance)
const tabCounts = ref<any>({})

const tabCountRows = [
  { k: 'notStart', label: '未开始' },
  { k: 'processing', label: '执行中' },
  { k: 'due3days', label: '3日内到期' },
  { k: 'overdue', label: '已超期' },
  { k: 'overdueDone', label: '本月延期完工' },
  { k: 'todayDone', label: '今日完工' },
  { k: 'monthDone', label: '本月完工' }
]

const formatTime = (v: any) => (v ? dayjs(v).format('YYYY-MM-DD HH:mm') : '-')

const statusText = (s: number) =>
  s === 0 ? '未开始' : s === 1 ? '执行中' : s === 2 ? '已结束' : s === 3 ? '已取消' : String(s ?? '-')

const reloadHome = async () => {
  home.value = await DashboardApi.getDashboardHome({
    taskTimeRange: taskRange.value,
    taskIncludeNotStart: includeNotStart.value
  })
}

const reloadTabCounts = async () => {
  const c = await DashboardApi.getWorkOrderTabCounts()
  tabCounts.value = {
    notStart: c.notStart,
    processing: c.processing,
    due3days: c.due3days,
    overdue: c.overdue,
    overdueDone: c.overdueDone,
    todayDone: c.todayDone,
    monthDone: c.monthDone
  }
}

const reloadAll = async () => {
  await Promise.all([reloadHome(), reloadTabCounts(), loadWoPage()])
}

const viewType = ref('processing')
const woList = ref<any[]>([])
const woTotal = ref(0)
const woLoading = ref(false)
const woQuery = reactive({ pageNo: 1, pageSize: 10 })

const loadWoPage = async () => {
  woLoading.value = true
  try {
    const data = await DashboardApi.getWorkOrderProgressPage({
      viewType: viewType.value,
      pageNo: woQuery.pageNo,
      pageSize: woQuery.pageSize
    })
    woList.value = data.list || []
    woTotal.value = data.total || 0
  } finally {
    woLoading.value = false
  }
}

watch(viewType, () => {
  woQuery.pageNo = 1
  loadWoPage()
})

onMounted(() => {
  reloadAll()
})
</script>

<style scoped>
.stat-label {
  font-size: 13px;
  color: var(--el-text-color-secondary);
}
.stat-value {
  font-size: 22px;
  font-weight: 600;
  margin-top: 8px;
}
.tab-counts {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.tab-count-row {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
</style>
