<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="aid" prop="aid">
        <el-input v-model="formData.aid" placeholder="请输入aid" />
      </el-form-item>
      <el-form-item label="bid" prop="bid">
        <el-input v-model="formData.bid" placeholder="请输入bid" />
      </el-form-item>
      <el-form-item label="登录名称" prop="un">
        <el-input v-model="formData.un" placeholder="请输入登录名称" />
      </el-form-item>
      <el-form-item label="pwd" prop="pwd">
        <el-input v-model="formData.pwd" placeholder="请输入pwd" />
      </el-form-item>
      <el-form-item label="ip" prop="ip">
        <el-input v-model="formData.ip" placeholder="请输入ip" />
      </el-form-item>
      <el-form-item label="logintime" prop="logintime">
        <el-date-picker
          v-model="formData.logintime"
          type="date"
          value-format="x"
          placeholder="选择logintime"
        />
      </el-form-item>
      <el-form-item label="status" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="remark" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入remark" />
      </el-form-item>
      <el-form-item label="1 所有权限 0 选择权限" prop="authType">
        <el-radio-group v-model="formData.authType">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="auth_data" prop="authData">
        <el-input v-model="formData.authData" placeholder="请输入auth_data" />
      </el-form-item>
      <el-form-item label="wxauth_data" prop="wxauthData">
        <el-input v-model="formData.wxauthData" placeholder="请输入wxauth_data" />
      </el-form-item>
      <el-form-item label="notice_auth_data" prop="noticeAuthData">
        <el-input v-model="formData.noticeAuthData" placeholder="请输入notice_auth_data" />
      </el-form-item>
      <el-form-item label="isadmin" prop="isadmin">
        <el-radio-group v-model="formData.isadmin">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="hexiao_auth_data" prop="hexiaoAuthData">
        <el-input v-model="formData.hexiaoAuthData" placeholder="请输入hexiao_auth_data" />
      </el-form-item>
      <el-form-item label="mdid" prop="mdid">
        <el-input v-model="formData.mdid" placeholder="请输入mdid" />
      </el-form-item>
      <el-form-item label="tmpl_orderconfirm" prop="tmplOrderconfirm">
        <el-radio-group v-model="formData.tmplOrderconfirm">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="tmpl_orderpay" prop="tmplOrderpay">
        <el-radio-group v-model="formData.tmplOrderpay">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="tmpl_ordershouhuo" prop="tmplOrdershouhuo">
        <el-radio-group v-model="formData.tmplOrdershouhuo">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="tmpl_ordertui" prop="tmplOrdertui">
        <el-radio-group v-model="formData.tmplOrdertui">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="tmpl_recharge" prop="tmplRecharge">
        <el-radio-group v-model="formData.tmplRecharge">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="tmpl_withdraw" prop="tmplWithdraw">
        <el-radio-group v-model="formData.tmplWithdraw">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="tmpl_formsub" prop="tmplFormsub">
        <el-radio-group v-model="formData.tmplFormsub">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="tmpl_kehuzixun" prop="tmplKehuzixun">
        <el-radio-group v-model="formData.tmplKehuzixun">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="tmpl_restaurant_booking" prop="tmplRestaurantBooking">
        <el-radio-group v-model="formData.tmplRestaurantBooking">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="showtj" prop="showtj">
        <el-radio-group v-model="formData.showtj">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="mid" prop="mid">
        <el-input v-model="formData.mid" placeholder="请输入mid" />
      </el-form-item>
      <el-form-item label="random_str" prop="randomStr">
        <el-input v-model="formData.randomStr" placeholder="请输入random_str" />
      </el-form-item>
      <el-form-item label="tmpl_uplv" prop="tmplUplv">
        <el-radio-group v-model="formData.tmplUplv">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="groupid" prop="groupid">
        <el-input v-model="formData.groupid" placeholder="请输入groupid" />
      </el-form-item>
      <el-form-item label="哪个管理员添加的" prop="addid">
        <el-input v-model="formData.addid" placeholder="请输入哪个管理员添加的" />
      </el-form-item>
      <el-form-item label="机构ID" prop="orgId">
        <el-input v-model="formData.orgId" placeholder="请输入机构ID" />
      </el-form-item>
      <el-form-item label="昵称" prop="nickname">
        <el-input v-model="formData.nickname" placeholder="请输入昵称" />
      </el-form-item>
      <el-form-item label="真实姓名" prop="username">
        <el-input v-model="formData.username" placeholder="请输入真实姓名" />
      </el-form-item>
      <el-form-item label="是否停用" prop="isNotused">
        <el-input v-model="formData.isNotused" placeholder="请输入是否停用" />
      </el-form-item>
      <el-form-item label="session_id" prop="sessionId">
        <el-input v-model="formData.sessionId" placeholder="请输入session_id" />
      </el-form-item>
      <el-form-item label="是否更改过密码0否 1是" prop="changePassword">
        <el-radio-group v-model="formData.changePassword">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="身份证号" prop="idCard">
        <el-input v-model="formData.idCard" placeholder="请输入身份证号" />
      </el-form-item>
      <el-form-item label="手机号" prop="mobileNumber">
        <el-input v-model="formData.mobileNumber" placeholder="请输入手机号" />
      </el-form-item>
      <el-form-item label="是否是部门组长" prop="isLeader">
        <el-input v-model="formData.isLeader" placeholder="请输入是否是部门组长" />
      </el-form-item>
      <el-form-item label="是否审核" prop="isConfirm">
        <el-radio-group v-model="formData.isConfirm">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="审核人id" prop="confirmAdmin">
        <el-input v-model="formData.confirmAdmin" placeholder="请输入审核人id" />
      </el-form-item>
      <el-form-item label="confirm_time" prop="confirmTime">
        <el-date-picker
          v-model="formData.confirmTime"
          type="date"
          value-format="x"
          placeholder="选择confirm_time"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { UsersDetailApi, UsersDetailVO } from '@/api/system/usersdetail'

/** 保服管理员 表单 */
defineOptions({ name: 'UsersDetailForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  aid: undefined,
  bid: undefined,
  un: undefined,
  pwd: undefined,
  ip: undefined,
  logintime: undefined,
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
  confirmTime: undefined,
})
const formRules = reactive({
})
const formRef = ref() // 表单 Ref

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await UsersDetailApi.getUsersDetail(id)
    } finally {
      formLoading.value = false
    }
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  await formRef.value.validate()
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as UsersDetailVO
    if (formType.value === 'create') {
      await UsersDetailApi.createUsersDetail(data)
      message.success(t('common.createSuccess'))
    } else {
      await UsersDetailApi.updateUsersDetail(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    // 发送操作成功的事件
    emit('success')
  } finally {
    formLoading.value = false
  }
}

/** 重置表单 */
const resetForm = () => {
  formData.value = {
    id: undefined,
    aid: undefined,
    bid: undefined,
    un: undefined,
    pwd: undefined,
    ip: undefined,
    logintime: undefined,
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
    confirmTime: undefined,
  }
  formRef.value?.resetFields()
}
</script>