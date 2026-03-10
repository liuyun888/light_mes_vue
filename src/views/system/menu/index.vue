<template>
  <!-- 搜索工作栏 -->
  <ContentWrap>
    <el-form
      ref="queryFormRef"
      :inline="true"
      :model="queryParams"
      class="-mb-15px"
      label-width="68px"
    >
      <el-form-item label="菜单名称" prop="name">
        <el-input
          v-model="queryParams.name"
          class="!w-240px"
          clearable
          placeholder="请输入菜单名称"
          @keyup.enter="handleQuery"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select
          v-model="queryParams.status"
          class="!w-240px"
          clearable
          placeholder="请选择菜单状态"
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
      v-if="refreshTable"
      :data="tableData"
      :tableColumn="tableColumn"
      :tableConfig="tableConfig"
    >
      <!-- 上层操作按钮 -->
      <template #btnSlot>
        <ql-button
          :btnType="'add'"
          :showType="'primary'"
          :strokeWidth="'5'"
          :text="'新增'"
          @handle-click="openForm('create')"
          v-hasPermi="['system:menu:create']"
        />
        <ql-button
          :btnType="isExpandAll ? 'toggleFold' : 'toggleExpand'"
          :showType="'primary'"
          :strokeWidth="'5'"
          :text="isExpandAll ? '折叠' : '展开'"
          @handle-click="toggleExpandAll"
        />
        <ql-button
          :btnType="'refresh'"
          :showType="'primary'"
          :strokeWidth="'5'"
          :text="'刷新菜单缓存'"
          @handle-click="refreshMenu"
        />
      </template>
      <!-- slot-operate -->
      <template #icon="{ scope }">
        <Icon :icon="scope.icon" />
      </template>
      <template #status="{ scope }">
        <el-switch
          class="ml-4px"
          v-model="scope.status"
          v-hasPermi="['system:menu:update']"
          :active-value="CommonStatusEnum.ENABLE"
          :inactive-value="CommonStatusEnum.DISABLE"
          :loading="menuStatusUpdating[scope.id]"
          @change="(val) => handleStatusChanged(scope, val)"
        />
      </template>
      <template #operate="{scope}">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['system:menu:update']"
        />
        <ql-button
          :btnType="'linkadd'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'新增'"
          @handle-click="openForm('create', undefined, scope.id)"
          v-hasPermi="['system:menu:create']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['system:menu:delete']"
        />
      </template>
    </ql-table2>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <MenuForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { handleTree } from '@/utils/tree'
import * as MenuApi from '@/api/system/menu'
import { MenuVO } from '@/api/system/menu'
import MenuForm from './MenuForm.vue'
import { CACHE_KEY, useCache } from '@/hooks/web/useCache'
import { CommonStatusEnum } from '@/utils/constants'

defineOptions({ name: 'SystemMenu' })

const { wsCache } = useCache()
const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const loading = ref(true) // 列表的加载中
const tableData = ref<any>([]) // 列表的数据
const queryParams = reactive({
  name: undefined,
  status: undefined
})
const queryFormRef = ref() // 搜索的表单
const isExpandAll = ref(false) // 是否展开，默认全部折叠
const refreshTable = ref(true) // 重新渲染表格状态

// 列表显示列
const tableColumn = ref([
  { label: '菜单名称', prop: 'name', minWidth: '200', align: 'left' },
  { label: '图标', slot: 'icon', minWidth: '80' },
  { label: '排序', prop: 'sort', minWidth: '80' },
  { label: '权限标识', prop: 'permission', minWidth: '280' },
  { label: '组件路径', prop: 'component', minWidth: '180' },
  { label: '组件名称', prop: 'componentName', minWidth: '120' },
  { label: '状态', slot: 'status', minWidth: '140' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '200' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  isPage: false,
  loading: loading,
  rowKey: 'id',
  apiKey: 'system-menu',
  defaultExpandAll: isExpandAll
})

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await MenuApi.getMenuList(queryParams)
    tableData.value = handleTree(data)
  } finally {
    loading.value = false
  }
}

/** 搜索按钮操作 */
const handleQuery = () => {
  getList()
}

/** 重置按钮操作 */
const resetQuery = () => {
  queryFormRef.value.resetFields()
  handleQuery()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number, parentId?: number) => {
  formRef.value.open(type, id, parentId)
}

const status = ref(false) // 初始化不执行change事件

/** 展开/折叠操作 */
const toggleExpandAll = () => {
  status.value = false
  refreshTable.value = false
  isExpandAll.value = !isExpandAll.value
  nextTick(() => {
    refreshTable.value = true
  })
}

/** 刷新菜单缓存按钮操作 */
const refreshMenu = async () => {
  try {
    await message.confirm('即将更新缓存刷新浏览器！', '刷新菜单缓存')
    // 清空，从而触发刷新
    wsCache.delete(CACHE_KEY.USER)
    wsCache.delete(CACHE_KEY.ROLE_ROUTERS)
    // 刷新浏览器
    location.reload()
  } catch {}
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await MenuApi.deleteMenu(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 开启/关闭菜单的状态 */
const menuStatusUpdating = ref({}) // 菜单状态更新中的 menu 映射。key：菜单编号，value：是否更新中
const handleStatusChanged = async (menu: MenuVO, val: number) => {
  if (status.value) {
    // 1. 标记 menu.id 更新中
    menuStatusUpdating.value[menu.id] = true
    try {
      // 2. 发起更新状态
      menu.status = val
      await MenuApi.updateMenu(menu)
    } finally {
      // 3. 标记 menu.id 更新完成
      menuStatusUpdating.value[menu.id] = false
    }
  } else {
    status.value = true
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
