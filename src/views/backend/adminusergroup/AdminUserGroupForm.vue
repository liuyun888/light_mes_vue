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
      <el-form-item label="sort" prop="sort">
        <el-input v-model="formData.sort" placeholder="请输入sort" />
      </el-form-item>
      <el-form-item label="name" prop="name">
        <el-input v-model="formData.name" placeholder="请输入name" />
      </el-form-item>
      <el-form-item label="status" prop="status">
        <el-radio-group v-model="formData.status">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="createtime" prop="createtime">
        <el-date-picker
          v-model="formData.createtime"
          type="date"
          value-format="x"
          placeholder="选择createtime"
        />
      </el-form-item>
      <el-form-item label="remark" prop="remark">
        <el-input v-model="formData.remark" placeholder="请输入remark" />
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
      <el-form-item label="hexiao_auth_data" prop="hexiaoAuthData">
        <el-input v-model="formData.hexiaoAuthData" placeholder="请输入hexiao_auth_data" />
      </el-form-item>
      <el-form-item label="mdid" prop="mdid">
        <el-input v-model="formData.mdid" placeholder="请输入mdid" />
      </el-form-item>
      <el-form-item label="showtj" prop="showtj">
        <el-radio-group v-model="formData.showtj">
          <el-radio value="1">请选择字典生成</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="按钮审核权限" prop="buttonAuthData">
        <el-input v-model="formData.buttonAuthData" placeholder="请输入按钮审核权限" />
      </el-form-item>
      <el-form-item label="是否开启复杂密码0否1是" prop="pwdComplex">
        <el-input v-model="formData.pwdComplex" placeholder="请输入是否开启复杂密码0否1是" />
      </el-form-item>
      <el-form-item label="是否开启数据加密" prop="dataEncrypt">
        <el-input v-model="formData.dataEncrypt" placeholder="请输入是否开启数据加密" />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script setup lang="ts">
import { AdminUserGroupApi, AdminUserGroupVO } from '@/api/backend/adminusergroup'

/** 保服管理员分组 表单 */
defineOptions({ name: 'AdminUserGroupForm' })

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
  sort: undefined,
  name: undefined,
  status: undefined,
  createtime: undefined,
  remark: undefined,
  authData: undefined,
  wxauthData: undefined,
  noticeAuthData: undefined,
  hexiaoAuthData: undefined,
  mdid: undefined,
  showtj: undefined,
  buttonAuthData: undefined,
  pwdComplex: undefined,
  dataEncrypt: undefined,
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
      formData.value = await AdminUserGroupApi.getAdminUserGroup(id)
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
    const data = formData.value as unknown as AdminUserGroupVO
    if (formType.value === 'create') {
      await AdminUserGroupApi.createAdminUserGroup(data)
      message.success(t('common.createSuccess'))
    } else {
      await AdminUserGroupApi.updateAdminUserGroup(data)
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
    sort: undefined,
    name: undefined,
    status: undefined,
    createtime: undefined,
    remark: undefined,
    authData: undefined,
    wxauthData: undefined,
    noticeAuthData: undefined,
    hexiaoAuthData: undefined,
    mdid: undefined,
    showtj: undefined,
    buttonAuthData: undefined,
    pwdComplex: undefined,
    dataEncrypt: undefined,
  }
  formRef.value?.resetFields()
}
</script>