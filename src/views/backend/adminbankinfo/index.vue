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
      <el-form-item label="所属机构" prop="orgId">
        <el-tree-select
          v-model="queryParams.orgId"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          node-key="id"
          clearable
          filterable
          placeholder="请选择所属机构"
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="开户名" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入开户名"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="卡号" prop="cardNumber">
        <el-input
          v-model="queryParams.cardNumber"
          placeholder="请输入卡号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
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
      <!-- 上层操作按钮 -->
      <template #btnSlot>
        <ql-button
          :btnType="'add'"
          :showType="'primary'"
          :strokeWidth="'5'"
          :text="'新增'"
          @handle-click="openForm('create')"
          v-hasPermi="['backend:admin-bankinfo:create']"
        />
        <ql-button
          :btnType="'export'"
          :showType="'info'"
          :plain="true"
          :text="'导出'"
          @handle-click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['backend:admin-bankinfo:export']"
        />
      </template>
      <!-- 操作 -->
      <template #operatre="{ scope }">
        <el-button
          link
          type="primary"
          @click="openForm('update', scope.id)"
          v-hasPermi="['backend:admin-bankinfo:update']"
        >
          编辑
        </el-button>
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <AdminBankinfoForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { AdminBankinfoApi, AdminBankinfoVO } from '@/api/backend/adminbankinfo'
import * as DeptApi from '@/api/system/dept'
import * as UserApi from '@/api/system/user'
import { defaultProps, handleTree } from '@/utils/tree'
import AdminBankinfoForm from './AdminBankinfoForm.vue'

/** 系统用户银行卡管理 列表 */
defineOptions({ name: 'AdminBankinfo' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref<AdminBankinfoVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const deptList = ref<any[]>([]) // 部门树数据
const userList = ref<any[]>([]) // 用户列表数据

const queryParams:any = reactive({
  pageNo: 1,
  pageSize: 10,
  aid: undefined,
  adminId: undefined,
  name: undefined,
  mobileNumber: undefined,
  idCard: undefined,
  cardNumber: undefined,
  bankName: undefined,
  amount: undefined,
  createTime: [],
  isDefault: undefined,
  isNotused: undefined,
  orgId: undefined
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

// 获取当前用户的所属机构
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()
queryParams.orgId = userStore.user.deptId

/** 加载部门树数据 */
const loadDeptTree = async () => {
  const data = await DeptApi.getDropList()
  deptList.value = handleTree(data)
}

/** 加载用户列表数据 */
const loadUserList = async () => {
  const data = await UserApi.getSimpleUserList()
  userList.value = data
}

/** 处理用户选择变化 */
const handleUserChange = (userId: number) => {
  const selectedUser = userList.value.find((user) => user.id === userId)
  if (selectedUser) {
    queryParams.name = selectedUser.nickname
  } else {
    queryParams.name = undefined
  }
}

// 列表显示列
const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '100' },
  { label: '登录名', prop: 'adminName', minWidth: '160' },
  { label: '所属机构', prop: 'orgName', minWidth: '200' },
  { label: '姓名', prop: 'name', minWidth: '120' },
  { label: '电话', prop: 'mobileNumber', minWidth: '120' },
  { label: '身份证号', prop: 'idCard', minWidth: '200' },
  { label: '卡号', prop: 'cardNumber', minWidth: '200' },
  { label: '开户行', prop: 'bankName', minWidth: '200' },
  { label: '结佣额度', prop: 'amount', minWidth: '120' },
  { label: '是否停用', prop: 'isNotused', minWidth: '120' },
  { label: '是否默认', prop: 'isDefault', minWidth: '120' },
  { fixed: 'right', label: '操作', slot: 'operatre', minWidth: '140' }
])
// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading: loading,
  isPage: true,
  total: total,
  apiKey: 'auth-admin-bankinfo',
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

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await AdminBankinfoApi.getAdminBankinfoPage(queryParams)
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
    await AdminBankinfoApi.deleteAdminBankinfo(id)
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
    const data = await AdminBankinfoApi.exportAdminBankinfo(queryParams)
    download.excel(data, '系统用户银行卡管理.xlsx')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(async () => {
  // 加载部门树和用户列表数据
  await Promise.all([loadDeptTree(), loadUserList()])
  // 加载列表数据
  await getList()
})
</script>
