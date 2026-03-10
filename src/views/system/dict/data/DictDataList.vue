<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="1200px">
    <!-- 表格 -->
    <ql-table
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
          v-hasPermi="['system:dict:create']"
        />
      </template>
      <!-- slot-operate -->
      <template #status="{ scope }">
        <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.status" />
      </template>
      <template #operate="{scope}">
        <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
          v-hasPermi="['system:dict:update']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
          v-hasPermi="['system:dict:delete']"
        />
      </template>
    </ql-table>
    <!-- 表单弹窗：添加/修改 -->
    <DictDataForm ref="formRef" @success="getList" />
  </Dialog>
</template>
<script lang="ts" setup>
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import * as DictDataApi from '@/api/system/dict/dict.data'
import * as DictTypeApi from '@/api/system/dict/dict.type'
import DictDataForm from './DictDataForm.vue'

defineOptions({ name: 'SystemDictData' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化
const route = useRoute() // 路由

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const dictCurrentType = ref('') // 字典类型
const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const tableData = ref([]) // 列表的数据
const dictTypeList = ref<DictTypeApi.DictTypeVO[]>() // 字典类型的列表

// 列表显示列
const tableColumn = ref([
  { label: '字典编码', prop: 'id', minWidth: '80' },
  { label: '字典标签', prop: 'label', minWidth: '100' },
  { label: '字典键值', prop: 'value', minWidth: '100' },
  { label: '字典排序', prop: 'sort', minWidth: '80' },
  { label: '状态', slot: 'status', minWidth: '100' },
  { label: '颜色类型', prop: 'colorType', minWidth: '100' },
  { label: '样式属性', prop: 'cssClass', minWidth: '100' },
  { label: '备注', prop: 'remark', minWidth: '100' },
  { label: '创建时间', prop: 'createTime', formatter: dateFormatter, minWidth: '160' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '120' }
])
// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: false,
  isCanSelect: false,
  isPage: false,
  loading: loading,
})
/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const params = {
      pageNo: 1,
      pageSize: 50,
      dictType: dictCurrentType.value
    }
    const data = await DictDataApi.getDictDataPage(params)
    tableData.value = data.list
    total.value = data.total
  } finally {
    loading.value = false
  }
}

/** 打开弹窗 */
const open = (type: string) => {
  dialogVisible.value = true
  dialogTitle.value = '字典数据管理'
  dictCurrentType.value = type
  getList()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 添加/修改操作 */
const formRef = ref()
const openForm = (type: string, id?: number) => {
  formRef.value.open(type, id, dictCurrentType.value)
}

/** 删除按钮操作 */
const handleDelete = async (id: number) => {
  try {
    // 删除的二次确认
    await message.delConfirm()
    // 发起删除
    await DictDataApi.deleteDictData(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 **/
// onMounted(async () => {
//   await getList()
//   // 查询字典（精简)列表
//   dictTypeList.value = await DictTypeApi.getSimpleDictTypeList()
// })
</script>
