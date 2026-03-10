<template>
  <!-- 列表 -->
  <ContentWrap>
    <ql-button
      :btnType="'search'"
      :showType="'primary'"
      :text="'IP 查询'"
      @handle-click="openForm"
    />
    <div style="width: 100%; height: 700px">
      <!-- AutoResizer 自动调节大小 -->
      <el-auto-resizer>
        <template #default="{ height, width }">
          <!-- Virtualized Table 虚拟化表格：高性能，解决表格在大数据量下的卡顿问题 -->
          <el-table-v2
            :columns="columns"
            :data="tableData"
            :width="width"
            :height="height"
            expand-column-key="id"
            class="ql-table-v2 mt-5"
          />
        </template>
      </el-auto-resizer>
    </div>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <AreaForm ref="formRef" />
</template>
<script setup lang="tsx">
import type { Column } from 'element-plus'
import AreaForm from './AreaForm.vue'
import * as AreaApi from '@/api/system/area'

defineOptions({ name: 'SystemArea' })

// 表格的 column 字段
const columns: Column[] = [
  {
    dataKey: 'id', // 需要渲染当前列的数据字段。例如说：{id:9527, name:'Mike'}，则填 id
    title: '编号', // 显示在单元格表头的文本
    width: 400, // 当前列的宽度，必须设置
    fixed: true, // 是否固定列
    key: 'id' // 树形展开对应的 key
  },
  {
    dataKey: 'name',
    title: '地名',
    width: 200
  }
]
// 表格的数据
const tableData = ref([])

/**
 * 获得数据列表
 */
const getList = async () => {
  tableData.value = await AreaApi.getAreaTree()
}

/** 添加/修改操作 */
const formRef = ref()
const openForm = () => {
  formRef.value.open()
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
<style lang="scss">
.ql-table-v2 {
  border: 1px solid #e8e8e8;
  border-radius: 8px 8px 0 0;
  overflow: hidden;
  .el-table-v2__left {
    box-shadow: none;
  }
  .el-table-v2__header {
    background: #f3f4f6;
  }
  .el-table-v2__header-cell {
    background: #f3f4f6;
    border-right: none;
    color: #2b2c2f ;
  }
}
</style>
