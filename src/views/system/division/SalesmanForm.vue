<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="90%">
    <el-row :gutter="24">
      <el-col :span="12">
        <el-form
          class="-mb-15px"
          :model="queryParams"
          ref="queryFormRef"
          :inline="true"
          label-width="88px"
        >
          <el-form-item label="登录账号" prop="username">
            <el-input
              v-model="queryParams.username"
              placeholder="请输入登录账号"
              clearable
              @keyup.enter="handleQuery"
              class="!w-240px"
            />
          </el-form-item>
          <el-form-item label="用户名称" prop="realName">
            <el-input
              v-model="queryParams.realName"
              placeholder="请输入用户名称"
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
        <ql-table2
          :data="tableData"
          :tableColumn="tableColumn"
          :tableConfig="tableConfig"
          @change-page="changePage"
          @handle-selection-change="handleSelectionChange"
        />
      </el-col>
      <el-col :span="12">
        <p class="mt-20px" style="line-height: 34px; color: black"><strong>已选业务员</strong></p>
        <ql-table2
          :data="selectedData"
          :tableColumn="tableColumn2"
          :tableConfig="tableConfig2"
          @change-page="changePage2"
        >
          <template #operate="{ scope }">
            <ql-button
              :btnType="'linkdelete'"
              :showType="'text'"
              :plain="true"
              :text="'删除'"
              @handle-click="handleDelete(scope.id)"
            />
          </template>
        </ql-table2>
      </el-col>
    </el-row>
    <template #footer>
      <el-button type="primary" :disabled="selectedRows.length <= 0" @click="submitForm"
        >确 定</el-button
      >
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { dateFormatter } from '@/utils/formatTime'
import * as UserApi from '@/api/system/user'
import * as DeptApi from '@/api/system/dept'
import { CACHE_KEY, useCache } from '@/hooks/web/useCache'
const { wsCache } = useCache()

defineOptions({ name: 'SystemDeptForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('分配业务员') // 弹窗的标题
const loading = ref(true) // 列表的加载中
const loading2 = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const total2 = ref(0) // 列表的总页数
const tableData = ref([]) // 列表的数
const userInfo = wsCache.get(CACHE_KEY.USER)
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  username: undefined,
  realName: undefined,
  deptId: userInfo.user.deptId
})
const queryParams2 = reactive({
  pageNo: 1,
  pageSize: 10,
  id: undefined
})
const queryFormRef = ref() // 搜索的表单
const deptId = ref()
const selectedData = ref([]) // 已选业务员

// 获取当前用户的所属机构
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()

/** 打开弹窗 */
const open = async (id: number) => {
  deptId.value = id
  resetQuery()
  getList2()
  dialogVisible.value = true
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const submitForm = async () => {
  try {
    const ids = selectedRows.value.map((item) => item.id)
    const params = {
      deptId: deptId.value,
      ids: ids
    }
    await DeptApi.addSalesman(params)
    message.success('分配成功')
    getList()
    getList2()
  } finally {
  }
}

// 已选列表-显示列
const tableColumn2 = ref([
  { label: 'ID', prop: 'id', minWidth: '80' },
  { label: '登陆账号', prop: 'username', minWidth: '140' },
  { label: '用户姓名', prop: 'realName', minWidth: '120' },
  { label: '手机号', prop: 'mobile', minWidth: '120' },
  { label: '操作', slot: 'operate', minWidth: '100' }
])
// 已选列表-列表配置
const tableConfig2 = ref({
  btnSlot: 'btnSlot',
  isCanFilter: false,
  isCanSelect: false,
  isPage: true,
  total: total2,
  apiKey: 'auth-saleman',
  pageNo: queryParams2.pageNo,
  pageSize: queryParams2.pageSize
})

// 已选列表-翻页
const changePage2 = (attr, num) => {
  if (attr === '1') {
    queryParams2.pageNo = num
  } else {
    queryParams2.pageNo = 1
    queryParams2.pageSize = num
  }
  getList2()
}

/** 重置表单 */
const getList2 = async () => {
  loading2.value = true
  try {
    queryParams2.id = deptId.value
    const data = await DeptApi.getSalesman(queryParams2)
    selectedData.value = data.list
    total2.value = data.total
  } finally {
    loading2.value = false
  }
}

// 列表显示列
const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '80' },
  { label: '登陆账号', prop: 'username', minWidth: '140' },
  { label: '用户姓名', prop: 'realName', minWidth: '120' },
  { label: '所属机构', prop: 'deptName', minWidth: '120' },
  { label: '所属权限组', prop: 'roleName', minWidth: '120' }
])
// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: false,
  isCanSelect: true,
  loading: loading,
  isPage: true,
  total: total,
  apiKey: 'auth-saleman',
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

/** 重置表单 */
const getList = async () => {
  loading.value = true
  try {
    const data = await UserApi.getSalesmanPage(queryParams)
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

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await DeptApi.deleteSalesman(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    getList()
    getList2()
  } catch {}
}
</script>
