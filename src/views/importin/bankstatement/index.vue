<template>
  <div class="flex" v-hasPermi="['importin:bankstate:import']">
    <el-select v-model="billType" placeholder="请选择流水类型" clearable class="!w-240px">
      <el-option
        v-for="dict in getStrDictOptions('bill_type')"
        :key="dict.value"
        :label="dict.label"
        :value="dict.value"
      />
    </el-select>
    <el-date-picker
      v-model="tableYear"
      type="year"
      :default-value="currentYear"
      class="!w-220px ml-10px"
      :clearable="false"
      :disabled-date="disabledDate"
      placeholder="请选择导入年份"
    />
    <el-upload
      ref="upload"
      action=""
      :limit="1"
      :http-request="uploadFile"
      :on-success="handleAvatarSuccess"
      :show-file-list="false"
      style="width: 50%"
      class="ml-5"
    >
      <template #trigger>
        <el-button type="primary" :disabled="!billType || !tableYear">选择导入文件</el-button>
      </template>
    </el-upload>
  </div>
  <p class="red"
    >注：<br />
    1，下载导入模板:
    <span
      class="blue"
      @click="downloadTemplate('银行流水对账导入模板.xlsx', '/files/银行流水对账导入模板.xlsx')"
      >银行流水对账导入模板.xlsx</span
    ><br />
    2，导入的Excel中必须要有模版中提供的表头，非必填项可不填<br />
    3，Excel表格中的数据不能含有公式和特殊字符；金额、数量等不能是文本格式，必须是数字格式！<br />
    4，Excel表格数据中数字默认保存2位小数，超出2位小数自动四舍五入！<br />
    5，Excel表格所有数据必须是同一流水类型，不能同时导入多种类型的流水进行对账！</p
  >

  <!-- 搜索工作栏 -->
  <ContentWrap class="mt-5">
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="88px"
    >
      <el-form-item label="所属机构" prop="orgId">
        <el-tree-select
          v-model="queryParams.orgId"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          node-key="id"
          placeholder="请选择所属机构"
          @keyup.enter="handleQuery"
          clearable
          filterable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="对账批次号" prop="accountNumber">
        <el-input
          v-model="queryParams.accountNumber"
          placeholder="请输入对账批次号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="到账状态" prop="billStatus">
        <el-select
          v-model="queryParams.billStatus"
          placeholder="请选择到账状态"
          clearable
          class="!w-240px"
          @keyup.enter="handleQuery"
        >
          <el-option
            v-for="dict in getStrDictOptions('bill_status')"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="对账状态" prop="accountStatus">
        <el-select
          v-model="queryParams.accountStatus"
          placeholder="请选择对账状态"
          clearable
          class="!w-240px"
          @keyup.enter="handleQuery"
        >
          <el-option
            v-for="dict in getStrDictOptions('account_status')"
            :key="dict.label"
            :label="dict.label"
            :value="dict.label"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="流水类型" prop="billType">
        <el-select
          v-model="queryParams.billType"
          placeholder="请选择流水类型"
          clearable
          class="!w-240px"
          @keyup.enter="handleQuery"
        >
          <el-option
            v-for="dict in getStrDictOptions('bill_type')"
            :key="dict.label"
            :label="dict.label"
            :value="dict.label"
          />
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
          :btnType="'recalibration'"
          :showType="'primary'"
          :strokeWidth="'5'"
          :text="'重新校验'"
          @handle-click="recheckBankState"
          v-hasPermi="['importin:bankstate:recalibration']"
        />
        <ql-button
          :btnType="'reconciliation'"
          :showType="'primary'"
          :strokeWidth="'5'"
          :text="'对账完毕'"
          @handle-click="completeBankState"
          v-hasPermi="['importin:bankstate:reconciliation']"
        />
      </template>
      <template #errorMsg="{ scope }">
        <span class="red">{{ scope.errorMsg }}</span>
      </template>
      <template #billStatus="{ scope }">
        <dict-tag
          :type="'bill_status'"
          :value="scope.billStatus"
          :showType="true"
          :textColor="'#464648'"
        />
      </template>
    </ql-table3>
  </ContentWrap>
</template>
<script setup lang="ts">
import dayjs from 'dayjs'
import { downloadTemplate } from '@/utils/download'
import { DICT_TYPE, getStrDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as DeptApi from '@/api/system/dept'
import { ImportinApi, BankStatementVO } from '@/api/importin/index'
import { defaultProps, handleTree } from '@/utils/tree'
import { disabledDate } from '@/utils/disabledDate'

defineOptions({ name: 'BankStatement' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const loading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const tableData = ref([])
const total = ref(0) // 列表的总页数
const billType = ref()
const tableYear = ref(new Date())
const currentYear = new Date()
// 部门树数据
const deptList = ref<any[]>([])
// 加载部门树数据
const loadDeptTree = async () => {
  const data = await DeptApi.getDropList()
  deptList.value = handleTree(data)
}

const queryParams: any = reactive({
  pageNo: 1,
  pageSize: 10,
  orgId: undefined,
  accountNumber: undefined,
  billStatus: undefined,
  accountStatus: undefined,
  billType: undefined
})

// 获取当前用户的所属机构
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()
queryParams.orgId = userStore.user.deptId

// 列表显示列
const tableColumn = ref([
  { label: '标的', prop: 'plateNo', minWidth: '260' },
  { label: '保单号', prop: 'policyNo', minWidth: '200' },
  { label: '对账前金额', prop: 'amount', minWidth: '120' },
  { label: '对账后金额', prop: 'accountAmount', minWidth: '120' },
  { label: '流水类型', prop: 'billType', minWidth: '140' },
  { label: '支付渠道', prop: 'payChannel', minWidth: '150' },
  { label: '机构名称', prop: 'orgShortname', minWidth: '150' },
  { label: '到账状态', slot: 'billStatus', minWidth: '120' },
  { label: '对账批次号', prop: 'accountNumber', minWidth: '150' },
  { label: '对账状态', prop: 'accountStatus', minWidth: '120' },
  { label: '失败原因', slot: 'errorMsg', minWidth: '200' },
  { label: '批次ID', prop: 'batchNo', minWidth: '200' },
  {
    label: '导入时间',
    prop: 'createTime',
    formatter: dateFormatter,
    minWidth: '170',
    showOverflowTooltip: true
  }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: true,
  loading: loading,
  isPage: true,
  total: total,
  apiKey: 'importin-bank-statement',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize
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

const selectedRows = ref<BankStatementVO[]>([]) // 选中的数据
/** 表格多选框选中数据 */
const handleSelectionChange = (selection: BankStatementVO[]) => {
  selectedRows.value = selection
}

/** 查询列表 */
const qltableRef = ref()
const getList = async () => {
  loading.value = true
  try {
    const params = {
      ...queryParams,
      tableYear: dayjs(tableYear.value).format('YYYY')
    }
    const data = await ImportinApi.getBankState(params)
    tableData.value = data.list
    total.value = data.total
    qltableRef.value.clearSelected()
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const queryFormRef = ref()
const resetQuery = () => {
  queryParams.pageNo = 1
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 重新校验 */
const recheckBankState = async () => {
  const ids = selectedRows.value.map((item) => item.id)
  const res = await ImportinApi.recheckBankState({
    ids: ids,
    tableYear: dayjs(tableYear.value).format('YYYY')
  })
  message.success(res)
}

/** 完成对账 */
const completeBankState = async () => {
  const ids = selectedRows.value.map((item) => item.id)
  const res = await ImportinApi.completeBankState({
    ids: ids,
    tableYear: dayjs(tableYear.value).format('YYYY')
  })
  message.success(res)
}

/** 导入列表 */
const uploadFile = async (option) => {
  if (option.file) {
    const data = new FormData()
    data.append('billType', billType.value)
    data.append('tableYear', dayjs(tableYear.value).format('YYYY'))
    data.append('file', option.file)
    const res = await ImportinApi.importBankState(data)
    message.success(res.data)
    getList()
  }
}

/** 解决上传文件只允许上传一次的问题 */
const upload = ref()
const handleAvatarSuccess = (res, file) => {
  upload.value.clearFiles() //上传成功之后清除历史记录
}

/** 初始化 **/
onMounted(async () => {
  // 加载部门树和用户列表
  await Promise.all([loadDeptTree()])
  await getList()
})
</script>
<style lang="scss" scoped>
.red {
  color: red;
  line-height: 1.6;
}
.blue {
  color: #335dc9;
  cursor: pointer;
}
</style>
