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
      <el-form-item label="机构名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入机构名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="机构简称" prop="orgShortName">
        <el-input
          v-model="queryParams.orgShortName"
          placeholder="请输入机构简称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="机构状态" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择机构状态"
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
          v-hasPermi="['system:dept:create']"
        />
        <ql-button
          :btnType="isExpandAll ? 'toggleFold' : 'toggleExpand'"
          :showType="'info'"
          :plain="true"
          :text="isExpandAll ? '折叠' : '展开'"
          @handle-click="toggleExpandAll"
        />
        <!-- <ql-button
          :btnType="'monthlimit'"
          :showType="'primary'"
          :strokeWidth="'5'"
          :text="'月度限额'"
          @handle-click="openLimit"
          v-hasPermi="['system:dept:adjustlimit']"
        /> -->
      </template>
      <!-- slot-operate -->
      <template #leader="{ scope }">
        {{ userList.find((user) => user.id === scope.leaderUserId)?.nickname }}
      </template>
      <template #orgType="{ scope }">
        <dict-tag :type="DICT_TYPE.ORG_TYPE" :value="scope.orgType" :showType="true" />
      </template>
      <!-- 状态 -->
      <template #status="{ scope }">
        <el-switch
          v-model="scope.status"
          :active-value="0"
          :inactive-value="1"
          @change="handleStatusChange(scope)"
        />
      </template>
      <template #operate="{ scope }">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['system:dept:update']"
        />
        <ql-button
          :btnType="'monthlimit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'月度限额'"
          @handle-click="openLimit(scope.id)"
          v-hasPermi="['system:dept:adjustlimit']"
        />
        <ql-button
          :btnType="'linkpay'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'支付清单选项'"
          @handle-click="openPayForm(scope.id)"
          v-hasPermi="['system:dept:pay']"
        />
        <!-- <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['system:dept:delete']"
        /> -->
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <DeptForm ref="formRef" @success="getList" />
  <!-- 支付清单选项弹窗 -->
  <payForm ref="formPayRef" @success="getList" />
  <!-- 额度调整弹窗 -->
  <adjustLimitForm ref="formAdjustLimitRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import { handleTree } from '@/utils/tree'
import * as DeptApi from '@/api/system/dept'
import DeptForm from './DeptForm.vue'
import payForm from './payForm.vue'
import adjustLimitForm from './adjustLimitForm.vue'
import * as UserApi from '@/api/system/user'
import { CommonStatusEnum } from '@/utils/constants'

defineOptions({ name: 'SystemDept' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const tableData = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 100,
  orgDeptFlag: '0',
  name: undefined,
  status: undefined
})
const queryFormRef = ref() // 搜索的表单
const isExpandAll = ref(true) // 是否展开，默认全部展开
const refreshTable = ref(true) // 重新渲染表格状态
const userList = ref<UserApi.UserVO[]>([]) // 用户列表

// 列表显示列
const tableColumn = ref([
  { label: '机构名称', prop: 'name', minWidth: '350', align: 'left' },
  { label: '机构代码', prop: 'orgCode', minWidth: '100' },
  { label: '机构ID', prop: 'orgNum', minWidth: '100' },
  { label: '机构简称', prop: 'orgShortname', minWidth: '100' },
  { label: '机构类型', slot: 'orgType', minWidth: '100' },
  { label: '状态', slot: 'status', minWidth: '100' },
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
  apiKey: 'system-dept',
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

/** 添加/修改操作 */
const formAdjustLimitRef = ref()
const openLimit = (id) => {
  formAdjustLimitRef.value.open(id)
}

/** 添加/修改操作 */
const formPayRef = ref()
const openPayForm = (id: number) => {
  formPayRef.value.open(id)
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

// /** 修改机构状态 */COMMON_STATUS
const handleStatusChange = async (row) => {
  try {
    if (row.name) {
      // 修改状态的二次确认
      const text = row.status === CommonStatusEnum.ENABLE ? '启用' : '停用'
      await message.confirm('确认要"' + text + '""' + row.name + '"机构吗?')
      // 发起修改状态
      await DeptApi.updateStatusDept({ id: row.id, status: row.status })
      message.success(`${text}'${row.name}'成功`)
    } else {
      // 刷新列表
      await getList()
    }
  } catch {
    // 取消后，进行恢复按钮
    row.status =
      row.status === CommonStatusEnum.ENABLE ? CommonStatusEnum.DISABLE : CommonStatusEnum.ENABLE
  }
}

/** 初始化 **/
onMounted(async () => {
  await getList()
  // 获取用户列表
  userList.value = await UserApi.getSimpleUserList()
})
</script>
