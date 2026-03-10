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
      <el-form-item label="aid" prop="aid">
        <el-input
          v-model="queryParams.aid"
          placeholder="请输入aid"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="bid" prop="bid">
        <el-input
          v-model="queryParams.bid"
          placeholder="请输入bid"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="登录名称" prop="un">
        <el-input
          v-model="queryParams.un"
          placeholder="请输入登录名称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="pwd" prop="pwd">
        <el-input
          v-model="queryParams.pwd"
          placeholder="请输入pwd"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="ip" prop="ip">
        <el-input
          v-model="queryParams.ip"
          placeholder="请输入ip"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="logintime" prop="logintime">
        <el-date-picker
          v-model="queryParams.logintime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
        />
      </el-form-item>
      <el-form-item label="status" prop="status">
        <el-select
          v-model="queryParams.status"
          placeholder="请选择status"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="remark" prop="remark">
        <el-input
          v-model="queryParams.remark"
          placeholder="请输入remark"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="1 所有权限 0 选择权限" prop="authType">
        <el-select
          v-model="queryParams.authType"
          placeholder="请选择1 所有权限 0 选择权限"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="auth_data" prop="authData">
        <el-input
          v-model="queryParams.authData"
          placeholder="请输入auth_data"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="wxauth_data" prop="wxauthData">
        <el-input
          v-model="queryParams.wxauthData"
          placeholder="请输入wxauth_data"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="notice_auth_data" prop="noticeAuthData">
        <el-input
          v-model="queryParams.noticeAuthData"
          placeholder="请输入notice_auth_data"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="isadmin" prop="isadmin">
        <el-select
          v-model="queryParams.isadmin"
          placeholder="请选择isadmin"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="hexiao_auth_data" prop="hexiaoAuthData">
        <el-input
          v-model="queryParams.hexiaoAuthData"
          placeholder="请输入hexiao_auth_data"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="mdid" prop="mdid">
        <el-input
          v-model="queryParams.mdid"
          placeholder="请输入mdid"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="tmpl_orderconfirm" prop="tmplOrderconfirm">
        <el-select
          v-model="queryParams.tmplOrderconfirm"
          placeholder="请选择tmpl_orderconfirm"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="tmpl_orderpay" prop="tmplOrderpay">
        <el-select
          v-model="queryParams.tmplOrderpay"
          placeholder="请选择tmpl_orderpay"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="tmpl_ordershouhuo" prop="tmplOrdershouhuo">
        <el-select
          v-model="queryParams.tmplOrdershouhuo"
          placeholder="请选择tmpl_ordershouhuo"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="tmpl_ordertui" prop="tmplOrdertui">
        <el-select
          v-model="queryParams.tmplOrdertui"
          placeholder="请选择tmpl_ordertui"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="tmpl_recharge" prop="tmplRecharge">
        <el-select
          v-model="queryParams.tmplRecharge"
          placeholder="请选择tmpl_recharge"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="tmpl_withdraw" prop="tmplWithdraw">
        <el-select
          v-model="queryParams.tmplWithdraw"
          placeholder="请选择tmpl_withdraw"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="tmpl_formsub" prop="tmplFormsub">
        <el-select
          v-model="queryParams.tmplFormsub"
          placeholder="请选择tmpl_formsub"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="tmpl_kehuzixun" prop="tmplKehuzixun">
        <el-select
          v-model="queryParams.tmplKehuzixun"
          placeholder="请选择tmpl_kehuzixun"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="tmpl_restaurant_booking" prop="tmplRestaurantBooking">
        <el-select
          v-model="queryParams.tmplRestaurantBooking"
          placeholder="请选择tmpl_restaurant_booking"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="showtj" prop="showtj">
        <el-select
          v-model="queryParams.showtj"
          placeholder="请选择showtj"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="mid" prop="mid">
        <el-input
          v-model="queryParams.mid"
          placeholder="请输入mid"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="random_str" prop="randomStr">
        <el-input
          v-model="queryParams.randomStr"
          placeholder="请输入random_str"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="tmpl_uplv" prop="tmplUplv">
        <el-select
          v-model="queryParams.tmplUplv"
          placeholder="请选择tmpl_uplv"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="groupid" prop="groupid">
        <el-input
          v-model="queryParams.groupid"
          placeholder="请输入groupid"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="哪个管理员添加的" prop="addid">
        <el-input
          v-model="queryParams.addid"
          placeholder="请输入哪个管理员添加的"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="机构ID" prop="orgId">
        <el-input
          v-model="queryParams.orgId"
          placeholder="请输入机构ID"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="昵称" prop="nickname">
        <el-input
          v-model="queryParams.nickname"
          placeholder="请输入昵称"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="真实姓名" prop="username">
        <el-input
          v-model="queryParams.username"
          placeholder="请输入真实姓名"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="是否停用" prop="isNotused">
        <el-input
          v-model="queryParams.isNotused"
          placeholder="请输入是否停用"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="session_id" prop="sessionId">
        <el-input
          v-model="queryParams.sessionId"
          placeholder="请输入session_id"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="是否更改过密码0否 1是" prop="changePassword">
        <el-select
          v-model="queryParams.changePassword"
          placeholder="请选择是否更改过密码0否 1是"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="身份证号" prop="idCard">
        <el-input
          v-model="queryParams.idCard"
          placeholder="请输入身份证号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="手机号" prop="mobileNumber">
        <el-input
          v-model="queryParams.mobileNumber"
          placeholder="请输入手机号"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="是否是部门组长" prop="isLeader">
        <el-input
          v-model="queryParams.isLeader"
          placeholder="请输入是否是部门组长"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="是否审核" prop="isConfirm">
        <el-select
          v-model="queryParams.isConfirm"
          placeholder="请选择是否审核"
          clearable
          class="!w-240px"
        >
          <el-option label="请选择字典生成" value="" />
        </el-select>
      </el-form-item>
      <el-form-item label="审核人id" prop="confirmAdmin">
        <el-input
          v-model="queryParams.confirmAdmin"
          placeholder="请输入审核人id"
          clearable
          @keyup.enter="handleQuery"
          class="!w-240px"
        />
      </el-form-item>
      <el-form-item label="confirm_time" prop="confirmTime">
        <el-date-picker
          v-model="queryParams.confirmTime"
          value-format="YYYY-MM-DD HH:mm:ss"
          type="daterange"
          start-placeholder="开始日期"
          end-placeholder="结束日期"
          :default-time="[new Date('1 00:00:00'), new Date('1 23:59:59')]"
          class="!w-220px"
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
          v-hasPermi="['system:users-detail:create']"
        >
          <Icon icon="ep:plus" class="mr-5px" /> 新增
        </el-button>
        <el-button
          type="success"
          plain
          @click="handleExport"
          :loading="exportLoading"
          v-hasPermi="['system:users-detail:export']"
        >
          <Icon icon="ep:download" class="mr-5px" /> 导出
        </el-button>
      </el-form-item>
    </el-form>
  </ContentWrap>

  <!-- 列表 -->
  <ContentWrap>
    <el-table v-loading="loading" :data="list" :stripe="true" :show-overflow-tooltip="true">
      <el-table-column label="id" align="center" prop="id" />
      <el-table-column label="aid" align="center" prop="aid" />
      <el-table-column label="bid" align="center" prop="bid" />
      <el-table-column label="登录名称" align="center" prop="un" />
      <el-table-column label="pwd" align="center" prop="pwd" />
      <el-table-column label="ip" align="center" prop="ip" />
      <el-table-column
        label="logintime"
        align="center"
        prop="logintime"
        :formatter="dateFormatter"
        width="180px"
      />
      <el-table-column label="status" align="center" prop="status" />
      <el-table-column label="remark" align="center" prop="remark" />
      <el-table-column label="1 所有权限 0 选择权限" align="center" prop="authType" />
      <el-table-column label="auth_data" align="center" prop="authData" />
      <el-table-column label="wxauth_data" align="center" prop="wxauthData" />
      <el-table-column label="notice_auth_data" align="center" prop="noticeAuthData" />
      <el-table-column label="isadmin" align="center" prop="isadmin" />
      <el-table-column label="hexiao_auth_data" align="center" prop="hexiaoAuthData" />
      <el-table-column label="mdid" align="center" prop="mdid" />
      <el-table-column label="tmpl_orderconfirm" align="center" prop="tmplOrderconfirm" />
      <el-table-column label="tmpl_orderpay" align="center" prop="tmplOrderpay" />
      <el-table-column label="tmpl_ordershouhuo" align="center" prop="tmplOrdershouhuo" />
      <el-table-column label="tmpl_ordertui" align="center" prop="tmplOrdertui" />
      <el-table-column label="tmpl_recharge" align="center" prop="tmplRecharge" />
      <el-table-column label="tmpl_withdraw" align="center" prop="tmplWithdraw" />
      <el-table-column label="tmpl_formsub" align="center" prop="tmplFormsub" />
      <el-table-column label="tmpl_kehuzixun" align="center" prop="tmplKehuzixun" />
      <el-table-column label="tmpl_restaurant_booking" align="center" prop="tmplRestaurantBooking" />
      <el-table-column label="showtj" align="center" prop="showtj" />
      <el-table-column label="mid" align="center" prop="mid" />
      <el-table-column label="random_str" align="center" prop="randomStr" />
      <el-table-column label="tmpl_uplv" align="center" prop="tmplUplv" />
      <el-table-column label="groupid" align="center" prop="groupid" />
      <el-table-column label="哪个管理员添加的" align="center" prop="addid" />
      <el-table-column label="机构ID" align="center" prop="orgId" />
      <el-table-column label="昵称" align="center" prop="nickname" />
      <el-table-column label="真实姓名" align="center" prop="username" />
      <el-table-column label="是否停用" align="center" prop="isNotused" />
      <el-table-column label="session_id" align="center" prop="sessionId" />
      <el-table-column label="是否更改过密码0否 1是" align="center" prop="changePassword" />
      <el-table-column label="身份证号" align="center" prop="idCard" />
      <el-table-column label="手机号" align="center" prop="mobileNumber" />
      <el-table-column label="是否是部门组长" align="center" prop="isLeader" />
      <el-table-column label="是否审核" align="center" prop="isConfirm" />
      <el-table-column label="审核人id" align="center" prop="confirmAdmin" />
      <el-table-column
        label="confirm_time"
        align="center"
        prop="confirmTime"
        :formatter="dateFormatter"
        width="180px"
      />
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
            v-hasPermi="['system:users-detail:update']"
          >
            编辑
          </el-button>
          <el-button
            link
            type="danger"
            @click="handleDelete(scope.row.id)"
            v-hasPermi="['system:users-detail:delete']"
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
  <UsersDetailForm ref="formRef" @success="getList" />
</template>

<script setup lang="ts">
import { dateFormatter } from '@/utils/formatTime'
import download from '@/utils/download'
import { UsersDetailApi, UsersDetailVO } from '@/api/system/usersdetail'
import UsersDetailForm from './UsersDetailForm.vue'

/** 保服管理员 列表 */
defineOptions({ name: 'UsersDetail' })

const message = useMessage() // 消息弹窗
const { t } = useI18n() // 国际化

const loading = ref(true) // 列表的加载中
const list = ref<UsersDetailVO[]>([]) // 列表的数据
const total = ref(0) // 列表的总页数
const queryParams = reactive({
  pageNo: 1,
  pageSize: 10,
  aid: undefined,
  bid: undefined,
  un: undefined,
  pwd: undefined,
  ip: undefined,
  logintime: [],
  status: undefined,
  remark: undefined,
  authType: undefined,
  authData: undefined,
  wxauthData: undefined,
  noticeAuthData: undefined,
  isadmin: undefined,
  hexiaoAuthData: undefined,
  mdid: undefined,
  tmplOrderconfirm: undefined,
  tmplOrderpay: undefined,
  tmplOrdershouhuo: undefined,
  tmplOrdertui: undefined,
  tmplRecharge: undefined,
  tmplWithdraw: undefined,
  tmplFormsub: undefined,
  tmplKehuzixun: undefined,
  tmplRestaurantBooking: undefined,
  showtj: undefined,
  mid: undefined,
  randomStr: undefined,
  tmplUplv: undefined,
  groupid: undefined,
  addid: undefined,
  orgId: undefined,
  nickname: undefined,
  username: undefined,
  isNotused: undefined,
  sessionId: undefined,
  changePassword: undefined,
  idCard: undefined,
  mobileNumber: undefined,
  isLeader: undefined,
  isConfirm: undefined,
  confirmAdmin: undefined,
  confirmTime: [],
  createTime: [],
})
const queryFormRef = ref() // 搜索的表单
const exportLoading = ref(false) // 导出的加载中

/** 查询列表 */
const getList = async () => {
  loading.value = true
  try {
    const data = await UsersDetailApi.getUsersDetailPage(queryParams)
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
    await UsersDetailApi.deleteUsersDetail(id)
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
    const data = await UsersDetailApi.exportUsersDetail(queryParams)
    download.excel(data, '保服管理员.xlsx')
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