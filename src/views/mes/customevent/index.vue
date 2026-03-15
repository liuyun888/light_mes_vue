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
      <el-form-item label="事件规则名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入事件规则名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="状态：0停用 1启用" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择状态：0停用 1启用"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="触发表单类型：task / record" prop="triggerForm">
        <el-input
          v-model="queryParams.triggerForm"
          placeholder="请输入触发表单类型：task / record"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="触发条件 JSON Array，如：[{field,op,value}]" prop="triggerCondition">
        <el-input
          v-model="queryParams.triggerCondition"
          placeholder="请输入触发条件 JSON Array，如：[{field,op,value}]"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="执行表单类型：task / work_order" prop="execForm">
        <el-input
          v-model="queryParams.execForm"
          placeholder="请输入执行表单类型：task / work_order"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="执行动作：start_task / finish_task / finish_work_order" prop="execAction">
        <el-input
          v-model="queryParams.execAction"
          placeholder="请输入执行动作：start_task / finish_task / finish_work_order"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="执行过滤：current_order / next_procedure" prop="execFilter">
        <el-input
          v-model="queryParams.execFilter"
          placeholder="请输入执行过滤：current_order / next_procedure"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="规则排序（数字小优先）" prop="sort">
        <el-input
          v-model="queryParams.sort"
          placeholder="请输入规则排序（数字小优先）"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="创建时间" prop="createTime">
        <el-date-picker
          v-model="queryParams.createTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item>
        <el-button @click="handleQuery"><Icon icon="ep:search" class="mr-5px" /> 搜索</el-button>
        <el-button @click="resetQuery"><Icon icon="ep:refresh" class="mr-5px" /> 重置</el-button>
        <el-button
          type="primary"
          plain
          @click="openForm('create')"
          v-hasPermi="['mes:custom-event:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:custom-event:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="主键ID" align="center" prop="id" />
      <el-table-column label="事件规则名称" align="center" prop="name" />
      <el-table-column label="状态：0停用 1启用" align="center" prop="status" />
      <el-table-column label="触发表单类型：task / record" align="center" prop="triggerForm" />
      <el-table-column label="触发条件 JSON Array，如：[{field,op,value}]" align="center" prop="triggerCondition" />
      <el-table-column label="执行表单类型：task / work_order" align="center" prop="execForm" />
      <el-table-column label="执行动作：start_task / finish_task / finish_work_order" align="center" prop="execAction" />
      <el-table-column label="执行过滤：current_order / next_procedure" align="center" prop="execFilter" />
      <el-table-column label="规则排序（数字小优先）" align="center" prop="sort" />
      <el-table-column
        label="创建时间"
        align="center"
        prop="createTime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="操作" align="center" min-width="120px">
        <template #default="scope">
          <el-button
            link
            type="primary"
            @click="openForm('update', scope.row.id)"
            v-hasPermi="['mes:custom-event:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['mes:custom-event:delete']"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>
    <!-- 分页 -->
    <Pagination
      :total="total"
      v-model:page="queryParams.pageNo"
      v-model:limit="queryParams.pageSize"
      @pagination="getList"
    />
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <CustomEventForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { CustomEventApi, CustomEventVO } from '@/api/mes/customevent'
import CustomEventForm from './CustomEventForm.vue'

/** 自定义事件规则（自动化触发配置） 列表 */
defineOptions({ name: 'CustomEvent' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<CustomEventVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  status: undefined,
  triggerForm: undefined,
  triggerCondition: undefined,
  execForm: undefined,
  execAction: undefined,
  execFilter: undefined,
  sort: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await CustomEventApi.getCustomEventPage(queryParams)
    list.value = data.list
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
    await CustomEventApi.deleteCustomEvent(id)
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
    const data = await CustomEventApi.exportCustomEvent(queryParams)
    download.excel(data, '自定义事件规则（自动化触发配置）.xls')
  } catch {
  } finally {
    exportLoading.value = false
  }
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>