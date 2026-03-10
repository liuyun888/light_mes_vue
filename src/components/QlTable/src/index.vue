<script lang="ts" setup>
import { ref } from 'vue'
import type { AllowDropType } from 'element-plus/es/components/tree/src/tree.type'
defineOptions({ name: 'QlTable' })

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

const emit = defineEmits(['changePage', 'handleSelectionChange'])

const pageNo = ref(props.tableConfig.pageNo || 1)
const pageSize = ref(props.tableConfig.pageSize || 20)

// 可拖拽列
const checkedColumns = props.tableColumn.map((item) => item.label)
const checkColumns = ref(checkedColumns)
// 处理节点点击事件，用于单击勾选
const treeRef = ref()
// 监听复选框变化的回调
const handleCheckChange = (checkedNodes) => {
  const i = checkColumns.value.indexOf(checkedNodes.label)
  if(i > -1) {
    checkColumns.value.splice(i, 1)
  } else {
    checkColumns.value.push(checkedNodes.label)
  }
}
// 控制拖拽的目标位置，仅允许平级拖拽
const allowDrop = (draggingNode, dropNode, type) => {
  // 获取拖拽节点和放置节点的层级
  const dragLevel = getLevel(draggingNode);
  const dropLevel = getLevel(dropNode);
  // 如果类型为 inner 或者层级不同，则不允许放置
  return type !== 'inner' && dragLevel === dropLevel;
}
// 辅助函数：计算节点所在的层级
const getLevel = (node) => {
  let level = 0;
  let parentNode = node;
  while (parentNode.parent) {
    level++;
    parentNode = parentNode.parent;
  }
  return level;
}

// 翻页事件
const changePage = (attr, num) => {
  emit('changePage', attr, num)
}

// 表格选择事件
const handleSelectionChange = (newSelection) => {
  emit('handleSelectionChange', newSelection)
}

// 点击表格某一行，勾选
const handleRowClick = (row) => {
  if (props.tableConfig.isCanSelect) {
    tableRef.value.toggleRowSelection(row)
  }
}

// 清除选中
const tableRef = ref()
const clearSelected = () => {
  tableRef.value.clearSelection()
}
// 暴露方法给父组件
defineExpose({ clearSelected })
</script>

<template>
  <div>
    <!-- 按钮 -->
    <div class="ql-table-top" v-if="props.tableConfig.btnSlot || props.tableConfig.isCanFilter">
      <div v-if="props.tableConfig.btnSlot">
        <slot :name="props.tableConfig.btnSlot"></slot>
      </div>
      <!-- 筛选列 -->
      <el-popover
        placement="bottom"
        :width="200"
        trigger="click"
        v-if="props.tableConfig.isCanFilter"
      >
        <template #reference>
          <el-button type="primary" circle>
            <icon-filter :style="{ fontSize: '18px' }" :stroke-width="4" />
          </el-button>
        </template>
        <!-- 筛选内容 -->
        <!-- <el-checkbox-group v-model="checkColumns">
          <el-checkbox
            :label="item.label"
            :value="item.label"
            v-for="(item, index) of props.tableColumn"
            :key="index"
            style="display: block"
          />
        </el-checkbox-group> -->
        <el-tree
          show-checkbox
          :default-checked-keys="checkColumns"
          check-on-click-node
          :data="props.tableColumn"
          node-key="label"
          draggable
          default-expand-all
          :allow-drop="allowDrop"
          @check-change="handleCheckChange"
          class="nocur-tree"
          ref="treeRef"
        />
      </el-popover>
    </div>
    <!-- 列表 -->
    <el-table
      border
      ref="tableRef"
      :class="{
        'ql-table': true,
        radius0: !props.tableConfig.btnSlot && !props.tableConfig.isCanFilter
      }"
      :data="props.data"
      v-loading="props.tableConfig.loading || false"
      :row-key="props.tableConfig.rowKey"
      :default-expand-all="props.tableConfig.defaultExpandAll"
      :stripe="props.tableConfig.stripe"
      :width="props.tableConfig.width || '100%'"
      :height="props.tableConfig.height || 'auto'"
      @selection-change="handleSelectionChange"
      @row-click="handleRowClick"
    >
      <el-table-column type="selection" width="55" fixed="left" :selectable="props.tableConfig.selectable" v-if="props.tableConfig.isCanSelect" />
      <template v-for="(item, index) of props.tableColumn" :key="index">
        <el-table-column
          :fixed="item.fixed"
          :prop="item.prop"
          :label="item.label"
          :width="item.width"
          :min-width="item.minWidth"
          :sortable="item.sortable"
          :resizable="item.resizable"
          :formatter="item.formatter ? item.formatter : null"
          :show-overflow-tooltip="item.showOverflowTooltip === 'F' ? false : true"
          :align="item.align || 'center'"
          v-if="!item.slot && checkColumns.indexOf(item.label) !== -1"
        />
        <el-table-column
          :fixed="item.fixed"
          :label="item.label"
          :width="item.width"
          :min-width="item.minWidth"
          :sortable="item.sortable"
          :resizable="item.resizable"
          :show-overflow-tooltip="item.showOverflowTooltip === 'F' ? false : true"
          :align="item.align || 'center'"
          v-else-if="item.slot && checkColumns.indexOf(item.label) !== -1"
        >
          <template #default="scope">
            <slot :name="item.slot" :scope="scope.row" :index="scope.$index"></slot>
          </template>
        </el-table-column>
      </template>
    </el-table>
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
.el-popper .el-checkbox-group {
  max-height: 500px;
  overflow-x: hidden;
  overflow-y: auto;
}
</style>
