<template>
  <!-- 搜索工作栏 -->
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="所属机构" prop="parentOrgId">
        <el-tree-select
          v-model="queryParams.parentOrgId"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          node-key="id"
          placeholder="请选择所属机构"
          clearable
          filterable
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="部门名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入部门名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="部门状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择部门状态"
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
      v-if="refreshTable"
    >
      <!-- 上层操作按钮 -->
      <template #btnSlot>
        <ql-button
          :btnType="'add'"
          :showType="'primary'"
          :strokeWidth="'5'"
          :text="'新增'"
          @handle-click="openForm('create')"
          v-hasPermi="['system:division:create']"
        />
        <ql-button
          :btnType="isExpandAll ? 'toggleFold' : 'toggleExpand'"
          :showType="'info'"
          :plain="true"
          :text="isExpandAll ? '折叠' : '展开'"
          @handle-click="toggleExpandAll"
        />
      </template>
      <template #parentName="{ scope }">
        {{scope.parentId && scope.parentId == 1 ? '顶级部门' : scope.parentName}}
      </template>
      <template #isNotused="{ scope }">
        <el-tag>{{scope.isNotused ? '是' : '否'}}</el-tag>
      </template>
      <!-- slot-operate -->
      <template #operate="{scope}">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['system:division:update']"
        />
        <ql-button
          :btnType="'linkdatarole'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'分配业务员'"
          @handle-click="openSalesman(scope.id)"
          v-hasPermi="['system:division:salesman']"
        />
        <!-- <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['system:division:delete']"
        /> -->
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <DeptForm ref="formRef" @success="getList" />
  <!-- 表单弹窗：分配业务员 -->
  <SalesmanForm ref="salesmanRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { defaultProps, handleTree } from '@/utils/tree'
import * as DeptApi from '@/api/system/dept'
import DeptForm from './DeptForm.vue'
import SalesmanForm from './SalesmanForm.vue'
import * as UserApi from '@/api/system/user'

defineOptions({ name: 'SystemDept' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref([]) // 列表的数据
const queryParams:any = reactive({
  pageNo: 1,
  pageSize: 100,
  orgDeptFlag: '1',
  parentOrgId: undefined,
  name: undefined,
  status: undefined
})
const queryFormRef = ref() // 搜索的表单
const isExpandAll = ref(true) // 是否展开，默认全部展开
const refreshTable = ref(true) // 重新渲染表格状态
const userList = ref<UserApi.UserVO[]>([]) // 用户列表
const deptList = ref<any[]>([]) // 机构树数据

// 获取当前用户的所属机构
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()
queryParams.parentOrgId = userStore.user.deptId

/** 加载机构树数据 */
const loadDeptTree = async () => {
  const data = await DeptApi.getDropList()
  deptList.value = handleTree(data)
}
/** 加载用户列表数据 */
const loadUserList = async () => {
  const data = await UserApi.getSimpleUserList()
  userList.value = data
}

// 列表显示列
const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '100', },
  { label: '部门代码', prop: 'orgCode', minWidth: '100', },
  { label: '部门名称', prop: 'name', minWidth: '300' },
  { label: '部门简称', prop: 'orgShortname', minWidth: '150', },
  { label: '所属机构', prop: 'parentOrgName', minWidth: '150' },
  { label: '负责人', prop: 'leaderUserName', minWidth: '150' },
  { label: '上级部门', slot: 'parentName', minWidth: '150' },
  { label: '是否停用', slot: 'isNotused', minWidth: '150' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '120' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  isPage: false,
  loading: loading,
  rowKey: 'id',
  apiKey: 'system-division',
  defaultExpandAll: isExpandAll
})

/** 查询部门列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await DeptApi.getDeptPage(queryParams)
    tableData.value = handleTree(data)
  } finally {
    loading.value = false
  }
}

/** 展开/折叠操作 */
const toggleExpandAll = () => {
  refreshTable.value = false
  isExpandAll.value = !isExpandAll.value
  nextTick(() => {
    refreshTable.value = true
  })
}

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryParams.pageNo = 1
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id)
}

/** 分配业务员操作 */
const salesmanRef = ref()
const openSalesman = (id: number) => {
  salesmanRef.value.open(id)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await DeptApi.deleteDept(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(async () => {  // 加载机构树和用户列表数据
  await Promise.all([loadDeptTree(), loadUserList()])
  await getList()
})
</script>
