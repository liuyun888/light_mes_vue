<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-row>
        <el-col :span="12">
          <el-form-item label="登录账号" prop="username">
            <el-input v-model="formData.username" placeholder="请输入登录账号" clearable />
          </el-form-item>
        </el-col>
      </el-row>
      <el-row v-if="formType === 'create'">
        <el-col :span="12">
          <el-form-item label="登录密码" prop="password">
            <el-input
              v-model="formData.password"
              :placeholder="formType === 'create' ? '请输入登录密码' : '留空表示不修改密码'"
              show-password
              type="password"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <p class="ml-3" style="line-height: 2.4">长度8位以上，由大小写字母、数字、特殊字符组成</p>
        </el-col>
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="用户姓名" prop="realName">
            <el-input
              v-model="formData.realName"
              placeholder="请输入用户姓名"
              clearable
              @change="changeRealName"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <!-- <el-form-item label="用户昵称" prop="nickname">
            <el-input v-model="formData.nickname" placeholder="请输入用户昵称" clearable disabled />
          </el-form-item> -->
        </el-col>
        <el-col :span="12">
          <el-form-item label="身份证号" prop="idCard">
            <el-input
              v-model="formData.idCard"
              maxlength="50"
              placeholder="请输入身份证号"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="手机号码" prop="mobile">
            <el-input
              v-model="formData.mobile"
              maxlength="11"
              placeholder="请输入手机号码"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="所属机构" prop="deptId">
            <el-tree-select
              v-model="formData.deptId"
              :data="deptList"
              :props="defaultProps"
              check-strictly
              node-key="id"
              placeholder="请选择所属机构"
              clearable
              filterable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12" />
        <el-col :span="12" v-if="checkPermi(['system:permission:assign-user-role'])">
          <el-form-item label="权限组" prop="roleIds">
            <el-select v-model="formData.roleIds" multiple clearable filterable>
              <el-option
                v-for="(item, index) of roleOptions"
                :value="item.id"
                :key="index"
                :label="item.name"
                >{{ item.name }}</el-option
              >
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="是否停用" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio value="1">是</el-radio>
              <el-radio value="0">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="测试用户" prop="isTest">
            <el-radio-group v-model="formData.isTest">
              <el-radio :value="true">是</el-radio>
              <el-radio :value="false">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script lang="ts" setup>
import { checkPermi } from '@/utils/permission'
import { CommonStatusEnum } from '@/utils/constants'
import { defaultProps, handleTree } from '@/utils/tree'
import * as PostApi from '@/api/system/post'
import * as DeptApi from '@/api/system/dept'
import * as UserApi from '@/api/system/user'
import type { FormInstance, FormRules } from 'element-plus'
import * as RoleApi from '@/api/system/role'

defineOptions({ name: 'SystemUserForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false)
const dialogTitle = ref('')
const formLoading = ref(false)
const formType = ref('')
const roleOptions: any = ref([]) // 权限组-角色下拉列表

// 基础表单数据
const formData: any = ref({
  id: undefined,
  username: '',
  nickname: '',
  deptId: undefined,
  postIds: [] as number[],
  email: '',
  mobile: '',
  sex: undefined,
  avatar: '',
  password: '',
  remark: '',
  status: CommonStatusEnum.ENABLE,
  // 用户详情
  usersDetailSaveReqVO: {
    id: undefined,
    idCard: '',
    username: '',
    authType: 0,
    isadmin: 0,
    isLeader: 0,
    isConfirm: 0,
    confirmTime: undefined,
    mobileNumber: '',
    status: '0',
    sessionId: '',
    changePassword: 0,
    confirmAdmin: undefined,
    tmplOrderconfirm: 0,
    tmplOrderpay: 0,
    tmplOrdershouhuo: 0,
    tmplOrdertui: 0,
    tmplRecharge: 0,
    tmplWithdraw: 0,
    tmplFormsub: 0,
    tmplKehuzixun: 0,
    tmplRestaurantBooking: 0,
    tmplUplv: 0
  }
})

// 基础信息验证规则
const formRules = reactive<FormRules>({
  username: [
    { required: true, message: '用户名称不能为空', trigger: 'blur' },
    // { pattern: /^[a-zA-Z0-9]{4,30}$/, message: '用户账号由数字、字母组成', trigger: 'blur' },
    { max: 30, message: '用户账号长度为不能超过30个字符', trigger: 'blur' }
  ],
  realName: [
    { required: true, message: '用户姓名不能为空', trigger: 'blur' },
    { max: 30, message: '用户姓名长度不能超过30个字符', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '密码不能为空', trigger: 'blur' },
    { min: 8, message: '密码长度为8位以上', trigger: 'blur' }
  ],
  mobile: [
    {
      pattern: /^(?:(?:\+|00)86)?1(?:3[\d]|4[5-79]|5[0-35-9]|6[5-7]|7[0-8]|8[\d]|9[189])\d{8}$/,
      message: '请输入正确的手机号码',
      trigger: 'blur'
    }
  ]
})

// 详细信息验证规则
const detailFormRules = reactive<FormRules>({
  idCard: [
    {
      pattern: /(^\d{15}$)|(^\d{18}$)|(^\d{17}(\d|X|x)$)/,
      message: '请输入正确的身份证号',
      trigger: 'blur'
    }
  ]
})

const formRef: any = ref<FormInstance>()
const deptList = ref<any[]>([])
const postList = ref<PostApi.PostVO[]>([])

// 修改用户姓名，同步修改用户昵称
const changeRealName = () => {
  formData.value.nickname = formData.value.realName
}

// 获取当前用户的所属机构
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()
// 打开弹窗
let openId = ref(null)
const open = async (type: string, id?: number, deptId?) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  openId.value = id ? id : null
  resetForm()
  // 权限组-角色下拉列表
  roleOptions.value = await RoleApi.getSimpleRoleList()

  // 修改时加载数据
  if (id) {
    formLoading.value = true
    try {
      const data = await UserApi.getUser(id)
      data.status = data.status + ''
      formData.value = {
        ...data,
        usersDetailSaveReqVO: data.usersDetailSaveReqVO || {}
      }
    } finally {
      formLoading.value = false
    }
  } else {
    formData.value.status = '0'
    formData.value.isTest = false
    formData.value.deptId = deptId ? deptId : userStore.user.deptId
  }

  // 加载部门和岗位数据
  deptList.value = handleTree(await DeptApi.getDropList())
  postList.value = await PostApi.getSimplePostList()
}
defineExpose({ open })

// 提交表单
const emit = defineEmits(['success'])
const submitForm = async () => {
  // 验证表单
  if (!formRef.value) return
  await Promise.all([formRef.value.validate()])
  // 提交数据
  formLoading.value = true
  try {
    const data = JSON.parse(JSON.stringify(formData.value))
    if (openId.value && data.username.indexOf('@') !== -1) {
      const arr = data.username.split('@')
      arr.splice(arr.length - 1, 1)
      data.username = arr.join('@')
      // data.username = data.username.split('@')[0]
    }
    if (formType.value === 'create') {
      await UserApi.createUser(data)
      message.success(t('common.createSuccess'))
    } else {
      await UserApi.updateUser(data)
      message.success(t('common.updateSuccess'))
    }
    dialogVisible.value = false
    emit('success')
  } finally {
    formLoading.value = false
  }
}

// 重置表单
const resetForm = () => {
  formData.value = {
    id: undefined,
    username: '',
    nickname: '',
    deptId: undefined,
    postIds: [],
    email: '',
    mobile: '',
    sex: undefined,
    avatar: '',
    password: '',
    remark: '',
    status: CommonStatusEnum.ENABLE,
    usersDetailSaveReqVO: {
      id: undefined,
      idCard: '',
      username: '',
      authType: 0,
      isadmin: 0,
      isLeader: 0,
      isConfirm: 0,
      confirmTime: undefined,
      mobileNumber: '',
      status: '0',
      sessionId: '',
      changePassword: 0,
      confirmAdmin: undefined,
      tmplOrderconfirm: 0,
      tmplOrderpay: 0,
      tmplOrdershouhuo: 0,
      tmplOrdertui: 0,
      tmplRecharge: 0,
      tmplWithdraw: 0,
      tmplFormsub: 0,
      tmplKehuzixun: 0,
      tmplRestaurantBooking: 0,
      tmplUplv: 0
    }
  }
  formRef.value?.resetFields()
}
</script>

<style scoped>
.mb-4 {
  margin-bottom: 16px;
}

.box-card :deep(.el-card__header) {
  padding: 12px 20px;
  font-weight: bold;
  color: #1f2d3d;
  background: #f5f7fa;
}
</style>
