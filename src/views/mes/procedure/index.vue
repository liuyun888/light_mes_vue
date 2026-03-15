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
      <el-form-item label="工序名称" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入工序名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="计价方式：1计件 2计时 3混合" prop="pricingType">
        <el-select
          v-model="queryParams.pricingType"
          placeholder="请选择计价方式：1计件 2计时 3混合"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="报工数配比，默认1.00，如0.5表示报工2个等于良品1个" prop="reportRatio">
        <el-input
          v-model="queryParams.reportRatio"
          placeholder="请输入报工数配比，默认1.00，如0.5表示报工2个等于良品1个"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="报工权限用户ID列表 JSON Array<Long>" prop="allowedUsers">
        <el-input
          v-model="queryParams.allowedUsers"
          placeholder="请输入报工权限用户ID列表 JSON Array<Long>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="关联不良品项ID列表 JSON Array<Long>" prop="defectItemIds">
        <el-input
          v-model="queryParams.defectItemIds"
          placeholder="请输入关联不良品项ID列表 JSON Array<Long>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="采集数据字段配置 JSON Array<CollectFieldVO>" prop="collectFields">
        <el-input
          v-model="queryParams.collectFields"
          placeholder="请输入采集数据字段配置 JSON Array<CollectFieldVO>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="作业指导图片URL列表 JSON Array<String>" prop="guideImages">
        <el-input
          v-model="queryParams.guideImages"
          placeholder="请输入作业指导图片URL列表 JSON Array<String>"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="备注" prop="remark">
        <el-input
          v-model="queryParams.remark"
          placeholder="请输入备注"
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
          v-hasPermi="['mes:procedure:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['mes:procedure:export']"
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
      <el-table-column label="工序名称" align="center" prop="name" />
      <el-table-column label="计价方式：1计件 2计时 3混合" align="center" prop="pricingType" />
      <el-table-column label="报工数配比，默认1.00，如0.5表示报工2个等于良品1个" align="center" prop="reportRatio" />
      <el-table-column label="报工权限用户ID列表 JSON Array<Long>" align="center" prop="allowedUsers" />
      <el-table-column label="关联不良品项ID列表 JSON Array<Long>" align="center" prop="defectItemIds" />
      <el-table-column label="采集数据字段配置 JSON Array<CollectFieldVO>" align="center" prop="collectFields" />
      <el-table-column label="作业指导书，HTML富文本内容" align="center" prop="guideContent" />
      <el-table-column label="作业指导图片URL列表 JSON Array<String>" align="center" prop="guideImages" />
      <el-table-column label="备注" align="center" prop="remark" />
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
            v-hasPermi="['mes:procedure:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['mes:procedure:delete']"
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
  <ProcedureForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { ProcedureApi, ProcedureVO } from '@/api/mes/procedure'
import ProcedureForm from './ProcedureForm.vue'

/** 工序定义 列表 */
defineOptions({ name: 'Procedure' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<ProcedureVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: undefined,
  pricingType: undefined,
  reportRatio: undefined,
  allowedUsers: undefined,
  defectItemIds: undefined,
  collectFields: undefined,
  guideContent: undefined,
  guideImages: undefined,
  remark: undefined,
  createTime: []
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ProcedureApi.getProcedurePage(queryParams)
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
    await ProcedureApi.deleteProcedure(id)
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
    const data = await ProcedureApi.exportProcedure(queryParams)
    download.excel(data, '工序定义.xls')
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