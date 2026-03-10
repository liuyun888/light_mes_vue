<template>
  <div class="user-main">
    <!-- 左侧部门树 -->
    <div class="user-ltree">
      <ContentWrap class="h-1/1 p0">
        <DeptTree @node-click="handleDeptNodeClick" />
      </ContentWrap>
    </div>
    <div class="user-rctn">
      <!-- 搜索 -->
      <ContentWrap>
        <el-form
          class="-mb-15px"
          :model="queryParams"
          ref="queryFormRef"
          :inline="true"
          label-width="88px"
        >
          <el-form-item label="用户名称" prop="realName">
            <el-input
              v-model="queryParams.realName"
              placeholder="请输入用户名称"
              clearable
              @keyup.enter="handleQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="登录账号" prop="username">
            <el-input
              v-model="queryParams.username"
              placeholder="请输入登录账号"
              clearable
              @keyup.enter="handleQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="手机号码" prop="mobile">
            <el-input
              v-model="queryParams.mobile"
              placeholder="请输入手机号码"
              clearable
              @keyup.enter="handleQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="状态" prop="status">
            <el-select
              v-model="queryParams.status"
              placeholder="用户状态"
              clearable
              class="!w-240px"
            >
              <el-option
                v-for="dict in getIntDictOptions(DICT_TYPE.COMMON_STATUS)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
          <el-form-item label="所属权限组" prop="roleName">
            <el-input
              v-model="queryParams.roleName"
              placeholder="请输入所属权限组"
              clearable
              @keyup.enter="handleQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="创建时间" prop="createTime">
            <el-date-picker
              v-model="queryParams.createTime"
              value-format="YYYY-MM-DD HH:mm:ss"
              type="datetimerange"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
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
      <ContentWrap style="margin-bottom: 0">
        <ql-table2
          :data="tableData"
          :tableColumn="tableColumn"
          :tableConfig="tableConfig"
          @change-page="changePage"
          @handle-selection-change="handleSelectionChange"
        >
          <!-- 上层操作按钮 -->
          <template #btnSlot>
            <ql-button
              :btnType="'add'"
              :showType="'primary'"
              :strokeWidth="'5'"
              :text="'新增'"
              @handle-click="openForm('create')"
              v-hasPermi="['system:user:create']"
            />
            <ql-button
              :btnType="'linkdatarole'"
              :showType="'info'"
              :plain="true"
              :text="'分配角色'"
              @handle-click="handleRoleBatch"
              v-hasPermi="['system:permission:assign-user-role']"
            />
            <ql-button
              :btnType="'import'"
              :showType="'info'"
              :plain="true"
              :text="'导入'"
              @handle-click="handleImport"
              v-hasPermi="['system:user:import']"
            />
            <ql-button
              :btnType="'export'"
              :showType="'info'"
              :plain="true"
              :text="'导出'"
              :loading="exportLoading"
              @handle-click="handleExport"
              v-hasPermi="['system:user:export']"
            />
            <ql-button
              :btnType="'linkdelete'"
              :showType="'info'"
              :plain="true"
              :text="'删除'"
              :disabled="selectedRows.length === 0"
              @handle-click="handleBatchDelete"
              :loading="deleteLoading"
              v-hasPermi="['system:user:update-password']"
            />
          </template>
          <!-- slot-operate -->
          <template #status="{ scope }">
            <el-switch
              v-model="scope.status"
              :active-value="1"
              :inactive-value="0"
              @change="handleStatusChange(scope)"
            />
          </template>
          <template #operate="{ scope }">
            <div class="flex items-center justify-center">
              <ql-button
                :btnType="'linkedit'"
                :isLink="true"
                :showType="'primary'"
                :linkText="'编辑'"
                @handle-click="openForm('update', scope.id)"
                v-hasPermi="['system:user:update']"
              />
              <el-dropdown
                @command="(command) => handleCommand(command, scope)"
                v-hasPermi="[
                  'system:user:delete',
                  'system:user:update-password',
                  'system:permission:assign-user-role'
                ]"
              >
                <ql-button
                  :btnType="'linkmore'"
                  :isLink="true"
                  :showType="'primary'"
                  :linkText="'更多'"
                  v-hasPermi="['system:user:update']"
                />
                <template #dropdown>
                  <el-dropdown-menu>
                    <el-dropdown-item
                      command="handleDelete"
                      v-if="checkPermi(['system:user:delete'])"
                    >
                      <Icon icon="ep:delete" />删除
                    </el-dropdown-item>
                    <el-dropdown-item
                      command="handleResetPwd"
                      v-if="checkPermi(['system:user:update-password'])"
                    >
                      <Icon icon="ep:key" />重置密码
                    </el-dropdown-item>
                    <el-dropdown-item
                      command="handleRole"
                      v-if="checkPermi(['system:permission:assign-user-role'])"
                    >
                      <Icon icon="ep:circle-check" />分配角色
                    </el-dropdown-item>
                  </el-dropdown-menu>
                </template>
              </el-dropdown>
            </div>
          </template>
        </ql-table2>
      </ContentWrap>
    </div>
  </div>

  <!-- 添加或修改用户对话框 -->
  <UserForm ref="formRef" @success="getList" />
  <!-- 用户导入对话框 -->
  <UserImportForm ref="importFormRef" @success="getList" />
  <!-- 分配角色 -->
  <UserAssignRoleForm ref="assignRoleFormRef" @success="getList" />
  <!-- 批量分配角色 -->
  <UserAssignRoleBatchForm ref="assignRoleBatchFormRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { checkPermi } from '@/utils/permission'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { CommonStatusEnum } from '@/utils/constants'
import * as UserApi from '@/api/system/user'
import UserForm from './UserForm.vue'
import UserImportForm from './UserImportForm.vue'
import UserAssignRoleForm from './UserAssignRoleForm.vue'
import UserAssignRoleBatchForm from './UserAssignRoleBatchForm.vue'
import DeptTree from './DeptTree.vue'

defineOptions({ name: 'SystemUser' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const route = useRoute()
const roleId = route.query.roleId ? route.query.roleId : undefined

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const tableData = ref([]) // 列表的数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  username: undefined,
  mobile: undefined,
  status: undefined,
  deptId: undefined,
  createTime: [],
  roleId: roleId
})
const queryFormRef = ref() // 搜索的表单

// 列表显示列
const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '80' },
  { label: '登陆账号', prop: 'username', minWidth: '200' },
  { label: '用户姓名', prop: 'realName', minWidth: '200' },
  // { label: '用户昵称', prop: 'nickname', minWidth: '140' },
  { label: '所属机构', prop: 'deptName', minWidth: '200' },
  { label: '所属权限组', prop: 'roleName', minWidth: '200' },
  { label: '是否停用', slot: 'status', minWidth: '120' },
  { label: '创建人', prop: 'creatorName', minWidth: '120' },
  { label: '创建时间', prop: 'createTime', formatter: dateFormatter, minWidth: '170' },
  { label: '最后登录时间', prop: 'loginDate', formatter: dateFormatter, minWidth: '170' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '150' }
])
// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: true,
  loading: loading,
  isPage: true,
  total: total,
  apiKey: 'auth-user',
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

const selectedRows = ref<UserApi.UserVO[]>([]) // 选中的数据
/** 表格多选框选中数据 */
const handleSelectionChange = (selection: UserApi.UserVO[]) => {
  selectedRows.value = selection
}

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await UserApi.getUserPage(queryParams)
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
  queryFormRef.value?.resetFields()
  handleQuery()
}

/** 处理部门被点击 */
const handleDeptNodeClick = async (row) => {
  queryParams.deptId = row.id
  await getList()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id, queryParams.deptId)
}

/** 用户导入 */
const importFormRef = ref()
const handleImport = () => {
  importFormRef.value.open()
}

/** 修改用户状态 */
const handleStatusChange = async (row: UserApi.UserVO) => {
  try {
    if (row.username) {
      // 修改状态的二次确认
      const text = row.status === CommonStatusEnum.ENABLE ? '启用' : '停用'
      await message.confirm('确认要"' + text + '""' + row.username + '"用户吗?')
      // 发起修改状态
      await UserApi.updateUserStatus(row.id, row.status)
      // 刷新列表
      await getList()
    }
  } catch {
    // 取消后，进行恢复按钮
    row.status =
      row.status === CommonStatusEnum.ENABLE ? CommonStatusEnum.DISABLE : CommonStatusEnum.ENABLE
  }
}

/** 批量删除 */
const deleteLoading = ref(false)
const handleBatchDelete = () => {
  ElMessageBox.confirm('确认删除该用户吗？', '提示', {
    confirmButtonText: '确 认',
    cancelButtonText: '取 消'
  })
    .then(async () => {
      deleteLoading.value = true
      try {
        const ids = selectedRows.value.map((item) => item.id)
        await UserApi.batchDeleteUser({ ids: ids })
        message.success('删除成功！')
        getList()
      } finally {
        deleteLoading.value = false
      }
    })
    .catch(() => console.info('操作取消'))
}

/** 导出按钮操作 */
const exportLoading = ref(false)
const handleExport = async () => {
  try {
    // 导出的二次确认
    await message.exportConfirm()
    // 发起导出
    exportLoading.value = true
    const data = await UserApi.exportUser(queryParams)
    download.excel(data, '用户数据.xlsx')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 操作分发 */
const handleCommand = (command: string, row: UserApi.UserVO) => {
  switch (command) {
    case 'handleDelete':
      handleDelete(row.id)
      break
    case 'handleResetPwd':
      handleResetPwd(row)
      break
    case 'handleRole':
      handleRole(row)
      break
    default:
      break
  }
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await UserApi.deleteUser(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 重置密码 */
const handleResetPwd = async (row: UserApi.UserVO) => {
  try {
    // 重置的二次确认
    const result = await message.prompt(
      '请输入"' + row.username + '"的新密码',
      t('common.reminder')
    )
    const password = result.value
    // 发起重置
    await UserApi.resetUserPwd(row.id, password)
    message.success('修改成功，新密码是：' + password)
  } catch {}
}

/** 分配角色 */
const assignRoleFormRef = ref()
const handleRole = (row: UserApi.UserVO) => {
  assignRoleFormRef.value.open(row)
}

/** 批量分配角色 */
const assignRoleBatchFormRef = ref()
const handleRoleBatch = () => {
  const ids = selectedRows.value.map((item) => item.id)
  if (ids.length > 0) {
    assignRoleBatchFormRef.value.open(ids)
  } else {
    message.warning('请至少选择一条数据再操作')
  }
}

/** 初始化 */
onMounted(() => {
  getList()
})
</script>
<style lang="scss">
.p0 .el-card__body {
  padding: 0 !important;
  .head-container:first-child {
    margin: 18px 12px 0;
  }
  .el-tree-node {
    padding: 3px 0;
    white-space: nowrap;
    line-height: 1;
    .custom-tree-node {
      display: block;
      overflow: hidden;
      text-overflow: ellipsis;
    }
  }
}
.el-popper.is-dark,
.el-popper.is-dark > .el-popper__arrow:before {
  background-color: #335dc9;
  border-color: #335dc9;
}
// 布局
.user-main {
  display: flex;
  justify-content: space-between;
}
.user-ltree {
  width: 260px;
}
.user-rctn {
  width: calc(100% - 270px);
}
@media screen and (max-width: 768px) {
  .user-main {
    display: block;
  }
  .user-ltree,
  .user-rctn {
    width: 100%;
  }
}
</style>
