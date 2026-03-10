<template>
  <!-- 状态切换 -->
  <el-tabs v-model="activeName" @tab-click="handleClick">
    <el-tab-pane
      :label="item.label"
      :name="item.value"
      v-for="(item, index) of status"
      :key="index"
    />
  </el-tabs>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="98px"
    >
      <el-form-item label="所属机构" prop="orgId">
        <el-tree-select
          v-model="queryParams.orgId"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          node-key="id"
          placeholder="请选择所属机构"
          class="!w-240px"
          clearable
          filterable
          @keyup.enter="handleQuery"
        />
        <el-switch
          class="ml-3"
          v-model="queryParams.includeSub"
          inline-prompt
          active-text="包含下级"
          inactive-text="不包含下级"
        />
      </el-form-item>
      <el-form-item label="领款人姓名" prop="exchangePayee">
        <el-input
          v-model="queryParams.exchangePayee"
          placeholder="请输入领款人姓名"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="手机号" prop="exchangePhone">
        <el-input
          v-model="queryParams.exchangePhone"
          placeholder="请输入手机号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="录入日期" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="上报日期" prop="signingDate">
        <el-date-picker
          v-model="queryParams.signingDate"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="认领日期" prop="claimTime">
        <el-date-picker
          v-model="queryParams.claimTime"
          value-format="YYYY-MM-DD"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="车牌号" prop="plateNo">
        <el-input
          v-model="queryParams.plateNo"
          placeholder="请输入车牌号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="保单号码" prop="policyNo">
        <el-input
          v-model="queryParams.policyNo"
          placeholder="请输入保单号码"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="数据来源" prop="source">
        <el-select
          v-model="queryParams.source"
          placeholder="请选择数据来源"
          clearable
          filterable
          class="!w-240px"
        >
          <el-option label="线上" :value="1" />
          <el-option label="线下" :value="2" />
        </el-select>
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
    <ql-table3
      ref="qltableRef"
      :data="tableData"
      :tableColumn="tableColumn"
      :tableConfig="tableConfig"
      @change-page="changePage"
      @handle-selection-change="handleSelectionChange"
    >
      <!-- 上层操作按钮 -->
      <template #btnSlot>
        <ql-button
          :btnType="'setTotal'"
          :showType="'primary'"
          :text="'合计'"
          @handle-click="handleSetTotal"
          v-hasPermi="['points:waterbill:setTotal']"
          :disabled="selectedRows.length == 0"
        />
        <ql-button
          :btnType="'reset'"
          :showType="'info'"
          :plain="true"
          :text="'取消合计'"
          @handle-click="handleSetTotalCancle"
          v-hasPermi="['points:waterbill:setTotal']"
          :disabled="selectedRows.length == 0"
        />
        <el-button class="total-price" type="warning" plain v-show="showTotal"
          >合计: {{ showTotalNum }}元</el-button
        >
        <ql-button
          :btnType="'export'"
          :showType="'info'"
          :plain="true"
          :text="'导出'"
          @handle-click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['points:waterbill:export']"
        />
      </template>
      <!-- 翻译 -->
      <template #exchangePayee="{ scope }">
        <el-button link type="primary" @click="openDetail(scope)">
          {{ scope.exchangePayee }}
        </el-button>
      </template>
      <template #feeClaimStatus="{ scope }">
        {{
          scope.feeClaimStatus === '01'
            ? '待认领'
            : scope.feeClaimStatus === '02'
              ? '待审核'
              : scope.feeClaimStatus === '03'
                ? '流水审核中'
                : scope.feeClaimStatus === '04'
                  ? '流水审核通过'
                  : scope.feeClaimStatus === '05'
                    ? '流水审核失败'
                    : scope.feeClaimStatus === '06'
                      ? '已到账'
                      : '转账失败'
        }}
      </template>
      <template #source="{ scope }">
        {{ scope.source == 1 ? '线上' : '线下' }}
      </template>
      <!-- 操作 -->
      <template #operate="{ scope }">
        <el-button link type="primary" @click.stop="openDetail(scope)">银行流水</el-button>
      </template>
      <!-- 下方合计 -->
      <template #footer>
        <p class="mt-3" style="text-align: right"> 合计：{{ amounts.bill }} </p>
      </template>
    </ql-table3>
  </ContentWrap>

  <!-- 查看详情 -->
  <waterBillForm ref="detailRef" />
</template>

<script setup lang="ts">
import { getStrDictOptions } from '@/utils/dict'
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import download from '@/utils/download'
import { downloadTemplate } from '@/utils/download'
import { BankWaterBillApi, BankWaterBillVO } from '@/api/points/index'
import { defaultProps, handleTree } from '@/utils/tree'
import * as DeptApi from '@/api/system/dept'
import dayjs from 'dayjs'
import waterBillForm from '../components/waterBillForm.vue'
import type { TabsPaneContext } from 'element-plus'

/** 银行流水 列表 */
defineOptions({ name: 'CxBankWaterBill' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref<BankWaterBillVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams: any = reactive({
  pageNo: 1,
  pageSize: 10,
  orgId: undefined,
  includeSub: false,
  exchangePayee: undefined,
  exchangePhone: undefined,
  createTime: [],
  signingDate: [],
  claimTime: [],
  plateNo: undefined,
  policyNo: undefined,
  source: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中
const amounts = ref({
  bill: undefined // 流水金额合计
})
const status = ref([
  { label: '流水审核中', value: '03' },
  { label: '流水审核通过', value: '04' },
  { label: '流水审核失败', value: '05' },
  { label: '已到账', value: '06' },
  { label: '转账失败', value: '07' }
])
const activeName = ref('03')
const feeClaimStatus = ref('03')
// 切换状态
const handleClick = (tab: TabsPaneContext, event: Event) => {
  feeClaimStatus.value = tab.props.name
  resetQuery()
}

// 获取当前用户的所属机构
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()
queryParams.orgId = userStore.user.deptId

// 列表显示列
const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '100' },
  { label: '对方流水号', prop: 'serial', minWidth: '160' },
  { label: '保单号', prop: 'policyNo', minWidth: '200' },
  { label: '所属机构', prop: 'orgName', minWidth: '150' },
  { label: '姓名', slot: 'exchangePayee', minWidth: '150' },
  { label: '用户身份标识', prop: 'exchangePhone', minWidth: '150' },
  { label: '用户证件识别码', prop: 'idCard', minWidth: '200' },
  { label: '车牌号', prop: 'plateNo', minWidth: '150' },
  { label: '银行卡号', prop: 'exchangeCardNumber', minWidth: '200' },
  { label: '数据来源', slot: 'source', minWidth: '150' },
  { label: '开户行', prop: 'exchangeBank', minWidth: '170' },
  { label: '保单积分', prop: 'premium', minWidth: '150' },
  { label: '保险积分(净)', prop: 'policyScore', minWidth: '150' },
  { label: '后补积分(净)', prop: 'policyExtraScore', minWidth: '150' },
  { label: '合计积分', prop: 'settleAmount', minWidth: '150' },
  { label: '上传清单时间', prop: 'signingDate', formatter: dateFormatter2, minWidth: '150' },
  { label: '认领状态', slot: 'feeClaimStatus', minWidth: '150' },
  { label: '到账时间', prop: 'billTime', formatter: dateFormatter, minWidth: '170' },
  { label: '认领时间', prop: 'claimTime', formatter: dateFormatter, minWidth: '170' },
  { label: '录入时间', prop: 'createTime', formatter: dateFormatter, minWidth: '170' },
  { label: '录入人', prop: 'adminName', minWidth: '150' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '150' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: true,
  loading: loading,
  showSummary: true,
  isPage: true,
  total: total,
  apiKey: 'points-water-bill',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize,
  footer: 'footer'
})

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

const selectedRows = ref<BankWaterBillVO[]>([]) // 选中的数据
/** 表格多选框选中数据 */
const handleSelectionChange = (selection: BankWaterBillVO[]) => {
  selectedRows.value = selection
}

/** 查询列表 */
const qltableRef = ref()
const getList = async () => {
  loading.value = true
  try {
    const params = JSON.parse(JSON.stringify(queryParams))
    if (!queryParams.orgId) {
      delete params.includeSub
    }
    if (queryParams.createTime.length > 0) {
      params.createTimeBegin = dayjs(queryParams.createTime[0]).format('YYYY-MM-DD')
      params.createTimeEnd = dayjs(queryParams.createTime[1]).format('YYYY-MM-DD')
    }
    if (queryParams.signingDate.length > 0) {
      params.signingDateBegin = dayjs(queryParams.signingDate[0]).format('YYYY-MM-DD')
      params.signingDateEnd = dayjs(queryParams.signingDate[1]).format('YYYY-MM-DD')
    }
    if (queryParams.claimTime.length > 0) {
      params.claimTimeBegin = dayjs(queryParams.claimTime[0]).format('YYYY-MM-DD')
      params.claimTimeEnd = dayjs(queryParams.claimTime[1]).format('YYYY-MM-DD')
    }
    delete params.createTime
    delete params.signingDate
    delete params.claimTime
    params.feeClaimStatus = feeClaimStatus.value
    const data = await BankWaterBillApi.getWaterBillPage(params)
    tableData.value = data.list
    total.value = data.total
    showTotal.value = false
    const res = await BankWaterBillApi.getAmountWaterBill(params)
    amounts.value.bill = res // 流水金额合计
    qltableRef.value.clearSelected()
  } finally {
    loading.value = false
  }
}

/** 银行流水按钮操作 */
const detailRef = ref()
const openDetail = (scope: any) => {
  detailRef.value.open(scope.id)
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

/** 导出按钮操作 */
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await BankWaterBillApi.exportWaterBill(queryParams)
    const filename =
      feeClaimStatus.value === '03'
        ? '流水审核中'
        : feeClaimStatus.value === '04'
          ? '流水审核通过'
          : feeClaimStatus.value === '05'
            ? '流水审核失败'
            : feeClaimStatus.value === '06'
              ? '已到账'
              : '转账失败'
    download.excel(data, `${filename}积分列表.xlsx`)
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 合计 */
const showTotalNum = ref('')
const showTotal = ref(false)
const handleSetTotal = () => {
  const payArr = selectedRows.value.map((item) => item.settleAmount)
  const num: any = payArr.reduce((total, current) => total + current, 0)
  showTotalNum.value = parseFloat(num).toFixed(2)
  showTotal.value = true
}

/** 取消合计 */
const handleSetTotalCancle = () => {
  showTotal.value = false
}

const deptList = ref<any[]>([]) // 机构树数据
/** 加载机构树数据 */
const loadDeptTree = async () => {
  const data = await DeptApi.getDropList()
  deptList.value = handleTree(data)
}

// 下拉框数据
import { payChannelLists, payChannelListsInit } from '@/utils/dictLists'

/** 初始化 **/
onMounted(async () => {
  // 下拉框数据实时更新
  payChannelListsInit()
  // 加载机构树数据
  await Promise.all([loadDeptTree()])
  await getList()
})
</script>
