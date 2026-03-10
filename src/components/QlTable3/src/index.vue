<script lang="ts" setup>
import { ref } from 'vue'
import type { AllowDropType } from 'element-plus/es/components/tree/src/tree.type'
import { ColumnApi } from '@/api/backend/savecolumn/index'
import type { TransferKey } from 'element-plus'

defineOptions({ name: 'QlTable3' })
const message = useMessage() // 消息弹窗

interface configFace {
  btnSlot?: string
  isCanFilter?: boolean
  isCanSelect?: boolean
  selectable?: boolean
  stripe?: boolean
  width?: string
  height?: string
  isPage: boolean
  total?: number
  pageNo?: number
  pageSize?: number
  loading?: boolean
  rowKey?: string
  defaultExpandAll?: boolean
  apiKey?: string
}
interface columnFace {
  fixed?: boolean
  label: string
  prop?: string
  slot?: string
  minWidth?: string
  width?: string
  sortable?: boolean
  resizable?: boolean
  formatter?: void
  showOverflowTooltip?: boolean
  align?: string
}

const props = defineProps<{
  tableConfig: configFace // 表格样式配置
  data: object // 表格数据
  tableColumn: Array<columnFace> // 表格显示列
}>()

const emit = defineEmits(['changePage', 'handleSelectionChange', 'handleColumnChange'])
const pageNo = ref(props.tableConfig.pageNo || 1)
const pageSize = ref(props.tableConfig.pageSize || 20)

// 翻页事件
const changePage = (attr, num) => {
  emit('changePage', attr, num)
}

const clearSelected = () => {
  checkedItems.value = []
  for (let i = 0; i < props.data.length; i++) {
    checkedItems.value.push(false)
  }
  checkAll.value = false
}
// 暴露方法给父组件
defineExpose({ clearSelected })

// 参数
const showTableColumns = ref()
const checkedColumns = ref()
const checkColumns = ref()
const sortTableColumn = ref()
const transferKey = ref(0) // 用于强制重新渲染的键值
const filterDialogVisible = ref(false)
const transferData: any = ref([])
const checkRValues = ref<TransferKey[]>([])
const checkAll = ref(false)
const checkedItems: any = ref([])
checkedColumns.value = props.tableColumn.map((item) => item.label)
checkColumns.value = checkedColumns.value
showTableColumns.value = checkedColumns.value // 表格显示选中列

// 根据数组顺序给table列排序
const initSortTableColumn = (data, showTableColumns) => {
  const arr = []
  for (let i = 0; i < data.length; i++) {
    const item = data[i]
    if (showTableColumns.indexOf(item.label) !== -1) {
      arr.push(item)
    }
  }
  return [...arr].sort((a, b) => {
    const indexA = showTableColumns.indexOf(a.label)
    const indexB = showTableColumns.indexOf(b.label)
    return indexA - indexB
  })
}

// 调整显示列
const initShowColumn = (data) => {
  for (let i = 0; i < data.length; i++) {
    const item = data[i]
    transferData.value.push({
      key: item.label,
      label: item.label
    })
  }
}

// 默认选中列
const filterDialogShow = () => {
  tableColumnChange()
  filterDialogVisible.value = true
  transferKey.value += 1
}
const tableColumnChange = async () => {
  const data = await ColumnApi.getColumn({ apiKey: props.tableConfig.apiKey || 'cx-cost-policy' })
  if (data && data.content) {
    checkColumns.value = JSON.parse(data.content)
  } else {
    checkColumns.value = checkedColumns.value
  }
  showTableColumns.value = checkColumns.value
}

// 右侧选中列change
const handleCheckR = (value: TransferKey[]) => {
  checkRValues.value = value
}
// 调整右侧选中列位置
const changeRCheckPos = (val) => {
  switch (val) {
    case '1':
      const arr11 = JSON.parse(JSON.stringify(deleteCheckR()[2]))
      const arr12 = JSON.parse(JSON.stringify(deleteCheckR()[0]))
      const arr13 = arr12.map((item) => item.label)
      checkColumns.value = [...arr13, ...arr11]
      // transferKey.value += 1
      break
    case '2':
      const newArray2 = JSON.parse(JSON.stringify(deleteCheckR()[2]))
      const i2 = deleteCheckR()[0][0].key == 0 ? 0 : deleteCheckR()[0][0].key - 1
      newArray2.splice(i2, 0, ...deleteCheckR()[0].map((item) => item.label))
      checkColumns.value = Array.from(newArray2)
      // transferKey.value += 1
      break
    case '3':
      const newArray3 = JSON.parse(JSON.stringify(deleteCheckR()[2]))
      const i3 =
        deleteCheckR()[1][0].key == newArray3.length - 1
          ? newArray3.length
          : deleteCheckR()[1][0].key - deleteCheckR()[1].length + 2
      newArray3.splice(i3, 0, ...deleteCheckR()[0].map((item) => item.label))
      checkColumns.value = Array.from(newArray3)
      // transferKey.value += 1
      break
    case '4':
      const newArray4 = deleteCheckR()[2].concat(deleteCheckR()[0].map((item) => item.label))
      checkColumns.value = Array.from(newArray4)
      // transferKey.value += 1
      break
    default:
      break
  }
}
// 从后往前删除右侧选中元素
const deleteCheckR = () => {
  const arr1: any = []
  const arr2: any = []
  const checkArr = JSON.parse(JSON.stringify(checkColumns.value))
  for (let i = 0; i < checkRValues.value.length; i++) {
    const item = checkRValues.value[i]
    const index = checkArr.indexOf(item)
    arr1.push({ key: index, label: item })
    arr2.push({ key: index, label: item })
  }
  arr1.sort((a, b) => a.key - b.key) // arr1-正序排列的数组
  arr2.sort((a, b) => b.key - a.key) // arr2-倒序排列的数组
  for (let i = arr1.length - 1; i >= 0; i--) {
    checkArr.splice(arr1[i].key, 1)
  }
  return [arr1, arr2, checkArr]
}
// 提交显示列
const filterDialogSubmit = async () => {
  showTableColumns.value = checkColumns.value
  sortTableColumn.value = initSortTableColumn(columnData.value, showTableColumns.value)
  // checkColumns 提交到后台
  const params = {
    apiKey: props.tableConfig.apiKey || 'cx-cost-policy',
    content: JSON.stringify(checkColumns.value)
  }
  await ColumnApi.saveColumn(params)
  message.success('保存成功')
  emit('handleColumnChange', sortTableColumn.value)
  filterDialogVisible.value = false
}

// 勾选原生 table 列
checkedItems.value.length = props.data.length
const handleCheckAllChange = () => {
  checkedItems.value = []
  if (checkAll.value) {
    for (let i = 0; i < props.data.length; i++) {
      checkedItems.value.push(checkAll.value)
    }
  }
  handleSelectionChange(checkedItems.value)
}
const handleCheckItemChange = () => {
  handleSelectionChange(checkedItems.value)
  let flag = true
  for (let i = 0; i < checkedItems.value.length; i++) {
    if (!checkedItems.value[i]) {
      flag = false
    }
  }
  checkAll.value = flag
}
const handleSelectionChange = (newSelection) => {
  const indexArr = []
  for (let i = 0; i < newSelection.length; i++) {
    if (newSelection[i]) {
      indexArr.push(i)
    }
  }
  const arr = []
  for (let i = 0; i < props.data.length; i++) {
    if (indexArr.indexOf(i) !== -1) {
      arr.push(props.data[i])
    }
  }
  emit('handleSelectionChange', arr)
}

// 初始化数据
const columnData = ref()
const initData = async (data) => {
  columnData.value = data
  showTableColumns.value = data.map((item) => item.label)
  initShowColumn(data)
  checkedColumns.value = data.map((item) => item.label)
  checkColumns.value = data.map((item) => item.label)
  await tableColumnChange()
  sortTableColumn.value = initSortTableColumn(data, showTableColumns.value)
  emit('handleColumnChange', sortTableColumn.value)
}

// 监听父组件data数据
watch(
  () => props.data,
  () => {
    for (let i = 0; i < props.data.length; i++) {
      checkedItems.value.push(false)
    }
  }
)
watch(
  () => props.tableColumn,
  (newVal) => {
    initData(newVal)
  },
  { immediate: true }
)
</script>

<template>
  <div>
    <!-- 按钮 -->
    <div class="ql-table-top" v-if="props.tableConfig.btnSlot || props.tableConfig.isCanFilter">
      <div v-if="props.tableConfig.btnSlot">
        <slot :name="props.tableConfig.btnSlot"></slot>
      </div>
      <!-- 筛选列 -->
      <el-button type="primary" @click="filterDialogShow" v-if="props.tableConfig.isCanFilter">
        <icon-filter :style="{ fontSize: '18px', marginRight: 3 }" :stroke-width="4" /> 调整显示列
      </el-button>
      <el-dialog
        v-model="filterDialogVisible"
        title="调整显示列"
        width="700"
        align-center
        v-if="props.tableConfig.isCanFilter"
        class="ql-filter-dialog"
      >
        <el-transfer
          :key="transferKey"
          v-model="checkColumns"
          filterable
          :titles="['备选列', '已选列']"
          :data="transferData"
          target-order="push"
          @right-check-change="handleCheckR"
        />
        <!-- 右侧按钮组 -->
        <div class="ql-filter-dialog-btns">
          <el-button type="primary" plain size="small" @click="changeRCheckPos('1')"
            ><icon-double-up
          /></el-button>
          <el-button type="primary" plain size="small" @click="changeRCheckPos('2')"
            ><icon-up
          /></el-button>
          <el-button type="primary" plain size="small" @click="changeRCheckPos('3')"
            ><icon-down
          /></el-button>
          <el-button type="primary" plain size="small" @click="changeRCheckPos('4')"
            ><icon-double-down
          /></el-button>
        </div>
        <!-- footer -->
        <template #footer>
          <el-button type="primary" @click="filterDialogSubmit">确定</el-button>
          <el-button type="primary" @click="filterDialogVisible = false">关闭</el-button>
        </template>
      </el-dialog>
    </div>
    <!-- 列表 -->
    <div class="ql-table-loading" :class="{ loading: props.tableConfig.loading }">
      <div class="ql-table-ys-loading"><icon-loading :size="44" :strokeWidth="2" /></div>
      <div class="ql-table-ys-wrapper">
        <table class="ql-table-ys">
          <thead>
            <tr style="z-index: 10; position: sticky !important; top: 0">
              <th
                style="
                  width: 50px;
                  z-index: 8;
                  position: sticky !important;
                  left: 0;
                  background: #f3f4f6;
                "
              >
                <input
                  type="checkbox"
                  v-model="checkAll"
                  @change="handleCheckAllChange"
                  v-if="props.tableConfig.isCanSelect"
                />
              </th>
              <th
                v-for="(item, index) of sortTableColumn"
                :key="index"
                :style="`min-width: ${item.minWidth}px;${item.fixed ? 'z-index: 9; position: sticky!important; right: 0; background: #f3f4f6;' : 'position: relative;'}`"
                >{{ item.label }}</th
              >
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) of props.data" :key="index">
              <td
                style="
                  width: 50px;
                  z-index: 8;
                  position: sticky !important;
                  left: 0;
                  background: white;
                "
              >
                <input
                  type="checkbox"
                  v-model="checkedItems[index]"
                  @change="handleCheckItemChange"
                  v-if="props.tableConfig.isCanSelect"
                />
              </td>
              <td
                v-for="(subItem, i) of sortTableColumn"
                :key="i"
                :style="`min-width: ${subItem.minWidth}px; ${subItem.fixed ? 'z-index: 9; position: sticky!important; right: 0; background: white;' : 'position: relative;'}`"
              >
                <div class="td-cell" :title="item[subItem.prop]" v-if="!subItem.slot">
                  {{ item[subItem.prop] }}
                </div>
                <slot :name="subItem.slot" :scope="item" v-else></slot>
              </td>
            </tr>
          </tbody>
        </table>
        <div class="ql-table-ys-nodata" v-if="props.data.length === 0">暂无数据</div>
      </div>
    </div>
    <!-- footer合计 -->
    <div v-if="props.tableConfig.footer">
      <slot :name="props.tableConfig.footer"></slot>
    </div>
    <!-- 页码 -->
    <Pagination
      v-if="props.tableConfig.isPage"
      :total="props.tableConfig.total || 0"
      v-model:page="pageNo"
      v-model:limit="pageSize"
      @current-change="(value) => changePage('1', value)"
      @size-change="(value) => changePage('2', value)"
    />
  </div>
</template>
<style lang="scss">
.ql-table-top {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.ql-table.el-table {
  border-radius: 8px 8px 0 0;
  &.radius0 {
    border-radius: 0;
  }
  th.el-table__cell {
    padding: 12px 0;
    background: #f3f4f6;
    border-right: none;
    color: #2b2c2f;
  }
  td.el-table__cell {
    border-bottom: 1px solid #e8e8e8;
    border-right: none;
    color: #464648;
  }
  .hover-row td.el-table__cell {
    background: #eef7fe;
    color: #4897d8;
  }
}
.ql-filter-dialog.el-dialog {
  .el-dialog__header {
    padding-left: 13px;
    padding-top: 10px;
  }
  .el-dialog__title {
    color: white;
  }
  .el-dialog__body {
    padding: 20px;
    display: flex;
    justify-content: center;
  }
}
.ql-filter-dialog-btns {
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  margin-left: 10px;
  .el-button {
    margin: 10px 0 0 0;
  }
}
.ql-table-loading {
  .ql-table-ys-loading {
    display: none;
  }
  &.loading {
    position: relative;
    .ql-table-ys-loading {
      position: absolute;
      z-index: 110;
      left: 0;
      top: 0;
      width: 100%;
      height: 100%;
      display: flex;
      justify-content: center;
      align-items: center;
      color: #335dc9;
    }
    &::before {
      content: '';
      position: absolute;
      top: 0;
      left: 0;
      right: 0;
      bottom: 0;
      background: rgba(255, 255, 255, 0.5);
      z-index: 99;
    }
  }
}
.ql-table-ys-wrapper {
  width: 100%;
  max-height: 500px;
  overflow: auto;
  border: 1px solid #e8e8e8;
  border-radius: 8px 8px 0 0;
  .ql-table-ys-nodata {
    line-height: 40px;
    text-align: center;
    color: #666;
  }
}
.ql-table-ys {
  box-sizing: border-box;
  border-spacing: 0;
  border-collapse: collapse;
  th,
  td {
    min-width: 50px;
    padding: 5px 10px;
    line-height: 1.5;
    border-bottom: 1px solid #e8e8e8;
    text-align: center;
  }
  th {
    padding: 10px;
    white-space: nowrap;
    background: #f3f4f6;
    color: #2b2c2f;
  }
  td {
    color: #464648;
  }
  tr:hover td {
    background: #eef7fe;
    color: #4897d8;
  }
  td .td-cell {
    width: 100%;
    height: 25px;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
}
.ql-table-ys-wrapper {
  $scrollbar-thumb-background: #d6d8dc;
  $scrollbar-track-background: rgb(232, 232, 232, 0.2);

  &::-webkit-scrollbar {
    z-index: 11;
    width: 10px;

    &:horizontal {
      height: 10px;
    }

    &-thumb {
      border-radius: 5px;
      width: 10px;
      background: $scrollbar-thumb-background;
    }

    &-corner {
      background: $scrollbar-track-background;
    }

    &-track {
      background: $scrollbar-track-background;

      &-piece {
        background: $scrollbar-track-background;
        width: 10px;
      }
    }
  }
}
</style>
