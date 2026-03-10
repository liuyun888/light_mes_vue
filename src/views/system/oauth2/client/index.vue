<template>
  <!-- 搜索 -->
  <ContentWrap>
    <el-form
      class="-mb-15px"
      :model="queryParams"
      ref="queryFormRef"
      :inline="true"
      label-width="68px"
    >
      <el-form-item label="应用名" prop="name">
        <el-input
          v-model="queryParams.name"
          placeholder="请输入应用名"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择状态" clearable class="!w-240px">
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
    <ql-table
      :data="tableData"
      :tableColumn="tableColumn"
      :tableConfig="tableConfig"
      @change-page="changePage"
    >
      <!-- 上层操作按钮 -->
      <template #btnSlot>
        <ql-button
          :btnType="'add'"
          :showType="'primary'"
          :text="'新增'"
          @handle-click="openForm('create')"
          v-hasPermi="['system:oauth2-client:create']"
        />
      </template>
      <!-- 应用图标 -->
      <template #logo="{scope}">
          <img width="40px" height="40px" :src="scope.logo" />
        </template>
        <!-- 状态 -->
        <template #status="{scope}">
          <dict-tag :type="DICT_TYPE.COMMON_STATUS" :value="scope.status" />
        </template>
      <!-- 访问令牌的有效期 -->
        <template #accessTokenValiditySeconds="{scope}">{{ scope.accessTokenValiditySeconds }} 秒</template>
      <!-- 刷新令牌的有效期 -->
        <template #refreshTokenValiditySeconds="{scope}">{{ scope.refreshTokenValiditySeconds }} 秒</template>
     <!-- 授权类型 -->
        <template #authorizedGrantTypes="{scope}">
          <el-tag
            :disable-transitions="true"
            :key="index"
            v-for="(authorizedGrantType, index) in scope.authorizedGrantTypes"
            :index="index"
            class="mr-5px"
          >
            {{ authorizedGrantType }}
          </el-tag>
        </template>
       <!-- 操作 -->
        <template #operate="{scope}">
           <ql-button
          :btnType="'linkedit'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'编辑'"
          @handle-click="openForm('update', scope.id)"
            v-hasPermi="['system:oauth2-client:update']"
        />
        <ql-button
          :btnType="'linkdelete'"
          :isLink="true"
          :showType="'primary'"
          :linkText="'删除'"
          @handle-click="handleDelete(scope.id)"
            v-hasPermi="['system:oauth2-client:delete']"
        />
        </template>
    </ql-table>
  </ContentWrap>

  <!-- 表单弹窗：添加/修改 -->
  <ClientForm ref="formRef" @success="getList" />
</template>
<script lang="ts" setup>
import { DICT_TYPE, getIntDictOptions } from '@/utils/dict'
import { dateFormatter } from '@/utils/formatTime'
import * as ClientApi from '@/api/system/oauth2/client'
import ClientForm from './ClientForm.vue'

defineOptions({ name: 'SystemOAuth2Client' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const total = ref(0) // 列表的总页数
const tableData = ref([]) // 列表的数据
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  name: null,
  status: undefined
})
const queryFormRef = ref() // 搜索的表单

// 列表显示列
const tableColumn = ref([
  { label: '客户端编号', prop: 'clientId', minWidth: '200' },
  { label: '客户端密钥', prop: 'secret', minWidth: '150' },
  { label: '应用名', prop: 'name', minWidth: '150' },
  { label: '应用图标', slot: 'logo', minWidth: '150' },
  { label: '状态', slot: 'status', minWidth: '150' },
  { label: '访问令牌的有效期', slot: 'accessTokenValiditySeconds', minWidth: '170' },
  { label: '刷新令牌的有效期', slot: 'refreshTokenValiditySeconds', minWidth: '170' },
  { label: '授权类型', slot: 'authorizedGrantTypes', minWidth: '260' },
  { label: '创建时间', prop: 'createTime', formatter: dateFormatter, minWidth: '170' },
  { fixed: 'right', label: '操作', slot: 'operate', minWidth: '150' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading: loading,
  isPage: true,
  total: total,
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

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await ClientApi.getOAuth2ClientPage(queryParams)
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
    await ClientApi.deleteOAuth2Client(id)
    message.success(t('common.delSuccess'))
    // 刷新列表
    await getList()
  } catch {}
}

/** 初始化 **/
onMounted(() => {
  getList()
})
</script>
