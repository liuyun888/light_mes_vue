<template>
  <ContentWrap>
    <!-- 搜索工作栏 -->
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="120px"
    >
      <el-form-item label="真实名字" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入真实名字"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="授权编码" prop="authorizationCode">
        <el-input
          v-model="queryParams.authorizationCode"
          placeholder="请输入授权编码"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="身份证号码" prop="idCardNumber">
        <el-input
          v-model="queryParams.idCardNumber"
          placeholder="请输入身份证号码"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>

      <el-form-item label="账号生效状态" prop="effectiveStatus">
        <el-select
          v-model="queryParams.effectiveStatus"
          placeholder="请选择账号生效状态"
          clearable
          filterable
          class="!w-240px"
        >
          <el-option label="生效" :value="1" />
          <el-option label="不生效" :value="2" />
        </el-select>
      </el-form-item>
      <el-form-item label="有效期开始时间" prop="validityBegin">
        <el-date-picker
          v-model="queryParams.validityBegin"
          value-format="YYYY-MM-DD"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="有效期结束时间" prop="validityEnd">
        <el-date-picker
          v-model="queryParams.validityEnd"
          value-format="YYYY-MM-DD"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="账号业务状态" prop="businessStatus">
        <el-select
          v-model="queryParams.businessStatus"
          placeholder="请选择账号业务状态"
          clearable
          filterable
          multiple
          class="!w-240px"
        >
          <el-option label="待完善个人信息" :value="0" />
          <el-option label="授权待审批" :value="1" />
          <el-option label="已授权" :value="2" />
          <el-option label="续期待审批" :value="3" />
          <el-option label="已续期" :value="4" />
          <el-option label="已过期" :value="5" />
          <el-option label="已取消" :value="6" />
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
    <ql-table2
      :data="tableData"
      :tableColumn="tableColumn"
      :tableConfig="tableConfig"
      @change-page="changePage"
      @handle-selection-change="handleSelectionChange"
    >
      <template #sex="{ scope }">
        <dict-tag :type="DICT_TYPE.SYSTEM_USER_SEX" :value="scope.sex" />
      </template>
      <template #idCardFront="{ scope }">
        <div class="imgpic" v-if="scope.idCardFront">
          <el-image
            class="h-30px w-30px"
            lazy
            :src="scope.idCardFront"
            :preview-src-list="[scope.idCardFront]"
            preview-teleported
            fit="cover"
          />
        </div>
      </template>
      <template #idCardReverse="{ scope }">
        <div class="imgpic" v-if="scope.idCardReverse">
          <el-image
            class="h-30px w-30px"
            lazy
            :src="scope.idCardReverse"
            :preview-src-list="[scope.idCardReverse]"
            preview-teleported
            fit="cover"
          />
        </div>
      </template>

      <template #effectiveStatus="{ scope }">
        {{ scope.effectiveStatus === 1 ? '生效' : '未生效' }}
      </template>
      <template #businessStatus="{ scope }">
        <span v-if="scope.businessStatus === 0">待完善个人信息</span>
        <span v-else-if="scope.businessStatus === 1">授权待审批</span>
        <span v-else-if="scope.businessStatus === 2">已授权</span>
        <span v-else-if="scope.businessStatus === 3">续期待审批</span>
        <span v-else-if="scope.businessStatus === 4">已续期</span>
        <span v-else-if="scope.businessStatus === 5">已过期</span>
        <span v-else-if="scope.businessStatus === 6">已取消</span>
      </template>
      <template #pendingApproveStatus="{ scope }">
        <span v-if="scope.pendingApproveStatus === 1">无需审批</span>
        <span v-else-if="scope.pendingApproveStatus === 2">待授权审批</span>
        <span v-else-if="scope.pendingApproveStatus === 3">待续期审批</span>
      </template>
      <template #authorizationApproveStatus="{ scope }">
        <span v-if="scope.authorizationApproveStatus === 1">待审核</span>
        <span v-else-if="scope.authorizationApproveStatus === 2">通过</span>
        <span v-else-if="scope.authorizationApproveStatus === 3">拒绝</span>
      </template>
      <template #renewalApproveStatus="{ scope }">
        <span v-if="scope.renewalApproveStatus === 1">待审核</span>
        <span v-else-if="scope.renewalApproveStatus === 2">通过</span>
        <span v-else-if="scope.renewalApproveStatus === 3">拒绝</span>
      </template>

      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkdetail'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'详情'"
          @handle-click="openDetails(scope.id)"
          v-hasPermi="['member:user:query']"
        />
        <el-dropdown
          @command="(command) => handleCommand(command, scope)"
          v-hasPermi="['member:user:update']"
          v-if="[1, 2, 3, 4].includes(scope.businessStatus)"
        >
          <ql-button
            :btnType="'linkmore'"
            :isLink="true"
            :showType="'primary'"
            :linkText="'更多'"
            v-hasPermi="['member:user:update']"
          />
          <template #dropdown>
            <el-dropdown-menu>
              <el-dropdown-item command="handleReview" v-if="[1, 3].includes(scope.businessStatus)">
                <Icon icon="ep:check" />通过
              </el-dropdown-item>
              <el-dropdown-item command="handleRefuse" v-if="[1, 3].includes(scope.businessStatus)">
                <Icon icon="ep:close" />拒绝
              </el-dropdown-item>
              <el-dropdown-item command="handleCancel" v-if="[2, 4].includes(scope.businessStatus)">
                <Icon icon="ep:circle-close" />取消授权
              </el-dropdown-item>
              <el-dropdown-item
                command="handleAuthorizationDept"
                v-if="[2, 4].includes(scope.businessStatus)"
              >
                <Icon icon="ep:office-building" />设置授权机构
              </el-dropdown-item>
              <el-dropdown-item
                command="handleDateChange"
                v-if="[2, 4].includes(scope.businessStatus)"
              >
                <Icon icon="ep:calendar" />设置授权日期
              </el-dropdown-item>
            </el-dropdown-menu>
          </template>
        </el-dropdown>
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：授权 -->
  <ReviewAuthorizationForm ref="reviewFormRef" @success="getList" />
  <!-- 表单弹窗：拒绝授权 -->
  <RefuseAuthorizationForm ref="refuseFormRef" @success="getList" />
  <!-- 表单弹窗：取消授权 -->
  <RevokeAuthorizationForm ref="revokeFormRef" @success="getList" />
  <!-- 表单弹窗：授权机构调整 -->
  <DeptChangeForm ref="authorizationDeptFormRef" @success="getList" />
  <!-- 表单弹窗：授权时间调整 -->
  <DateChangeForm ref="dateChangeFormRef" @success="getList" />
  <!-- 弹窗：详情-->
  <DetailsForm ref="detailsRef" @success="getList" />
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter, dateFormatter2 } from '@/utils/formatTime'
import download from '@/utils/download'
import { AuthorizationApi, AuthorizationLimitVO } from '@/api/authorization/authorizationReview'
import RevokeAuthorizationForm from './RevokeAuthorizationForm.vue'
import ReviewAuthorizationForm from './ReviewAuthorizationForm.vue'
import RefuseAuthorizationForm from './RefuseAuthorizationForm.vue'
import DateChangeForm from './DateChangeForm.vue'
import DeptChangeForm from './DeptChangeForm.vue'
import DetailsForm from './DetailsForm.vue'

import dayjs from 'dayjs'

/** 转账每月限额 列表 */
defineOptions({ name: 'AuthorizationLimit' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref<AuthorizationLimitVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  authorizationCode: undefined,
  idCardNumber: undefined,
  effectiveStatus: undefined,
  businessStatus: undefined,
  validityBegin: [],
  validityEnd: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 列表显示列
const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '80' },
  { label: '手机号', prop: 'mobile', minWidth: '120' },
  { label: '真实姓名', prop: 'name', minWidth: '120' },
  { label: '性别', slot: 'sex', minWidth: '80' },
  { label: '年龄', prop: 'age', minWidth: '80' },
  { label: '身份证号码', prop: 'idCardNumber', minWidth: '180' },
  { label: '身份证正面', slot: 'idCardFront', minWidth: '120' },
  { label: '身份证反面', slot: 'idCardReverse', minWidth: '120' },
  { label: '身份类型', prop: 'identityType', minWidth: '120' },
  { label: '拟开展业务', prop: 'businessOperation', minWidth: '160' },
  { label: '电子邮箱', prop: 'email', minWidth: '120' },
  { label: '有效期开始日期', prop: 'validityBegin', minWidth: '150' },
  { label: '有效期结束日期', prop: 'validityEnd', minWidth: '150' },
  { label: '账号生效状态', slot: 'effectiveStatus', minWidth: '120' },
  { label: '账号业务状态', slot: 'businessStatus', minWidth: '150' },
  { label: '待审批状态', slot: 'pendingApproveStatus', minWidth: '120' },
  { label: '授权审批状态', slot: 'authorizationApproveStatus', minWidth: '120' },
  { label: '续期审批状态', slot: 'renewalApproveStatus', minWidth: '120' },
  { label: '授权编码', prop: 'authorizationCode', minWidth: '180' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '150' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading: loading,
  showSummary: true,
  isPage: true,
  total: total,
  apiKey: 'authorization-limit',
  pageNo: queryParams.pageNo,
  pageSize: queryParams.pageSize,
  footer: 'footer'
})

const selectedRows = ref<AuthorizationLimitVO[]>([]) // 选中的数据
/** 表格多选框选中数据 */
const handleSelectionChange = (selection: AuthorizationLimitVO[]) => {
  selectedRows.value = selection
  console.log(selection)
}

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

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const params = JSON.parse(JSON.stringify(queryParams))

    const data = await AuthorizationApi.getAuthorizationLimitPage(params)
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

/** 详情 */
const detailsRef = ref()
const openDetails = async (id: number) => {
  detailsRef.value.open(id)
}

/** 审核按钮操作 */
const reviewFormRef = ref()
const openReview = async (type: number, id: number) => {
  reviewFormRef.value.open(type, id)
}

/** 拒绝操作 */
const refuseFormRef = ref()
const openRefuse = async (type: number, id: number) => {
  refuseFormRef.value.open(type, id)
}

/** 取消按钮操作 */
const revokeFormRef = ref()
const openCancel = async (type: number, id: number) => {
  revokeFormRef.value.open(type, id)
}

/** 调整授权机构 */
const authorizationDeptFormRef = ref()
const openAuthorizationDept = async (type: number, id: number) => {
  authorizationDeptFormRef.value.open(type, id)
}

/** 日期变更按钮操作 */
const dateChangeFormRef = ref()
const openDateChange = async (type: number, id: number) => {
  dateChangeFormRef.value.open(type, id)
}

/** 操作分发 */
const handleCommand = (command: string, row: AuthorizationLimitVO) => {
  switch (command) {
    case 'handleReview':
      openReview(row.businessStatus, row.id)
      break
    case 'handleRefuse':
      openRefuse(row.businessStatus, row.id)
      break
    case 'handleCancel':
      openCancel(row.businessStatus, row.id)
      break
    case 'handleAuthorizationDept':
      openAuthorizationDept(row.businessStatus, row.id)
      break
    case 'handleDateChange':
      openDateChange(row.businessStatus, row.id)
      break
    default:
      break
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
<style lang="scss" scoped>
.imgpic {
  display: inline-flex;
  justify-content: center;
  align-items: center;
  background-color: var(--el-color-primary);
  img {
    max-height: 30px;
  }
}
</style>
