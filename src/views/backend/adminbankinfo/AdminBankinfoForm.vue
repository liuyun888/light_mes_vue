<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible">
    <el-form
      ref="formRef"
      :model="formData"
      :rules="formRules"
      label-width="100px"
      v-loading="formLoading"
    >
      <el-form-item label="用户" prop="adminId">
        <el-select-v2
          v-model="formData.adminId"
          placeholder="请选择用户"
          clearable
          filterable
          :disabled="formType !== 'create'"
          :options="userLists"
          :value-on-clear="() => undefined"
        />
      </el-form-item>
      <el-form-item label="开户名" prop="name">
        <el-input v-model="formData.name" placeholder="请输入开户名" clearable />
      </el-form-item>
      <el-form-item label="银行卡号" prop="cardNumber">
        <el-input v-model="formData.cardNumber" placeholder="请输入银行卡号" clearable />
      </el-form-item>
      <el-form-item label="身份证号" prop="idCard">
        <el-input v-model="formData.idCard" placeholder="请输入身份证号" clearable />
      </el-form-item>
      <el-form-item label="开户行" prop="bankName">
        <el-input v-model="formData.bankName" placeholder="请输入开户行" clearable />
      </el-form-item>
      <el-form-item label="手机号" prop="mobileNumber">
        <el-input v-model="formData.mobileNumber" placeholder="请输入手机号" clearable />
      </el-form-item>
      <el-form-item label="结佣额度" prop="amount">
        <el-input v-model="formData.amount" placeholder="请输入结佣额度" clearable />
      </el-form-item>
      <el-form-item label="是否停用" prop="isNotused">
        <el-radio-group v-model="formData.isNotused">
          <el-radio :label="'是'" :value="'是'">是</el-radio>
          <el-radio :label="'否'" :value="'否'">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <el-form-item label="是否默认" prop="isDefault">
        <el-radio-group v-model="formData.isDefault">
          <el-radio :label="'是'" :value="'是'">是</el-radio>
          <el-radio :label="'否'" :value="'否'">否</el-radio>
        </el-radio-group>
      </el-form-item>
      <!-- <el-form-item label="所属机构" prop="orgId">
        <el-tree-select
          v-model="formData.orgId"
          :data="deptList"
          :props="defaultProps"
          check-strictly
          node-key="id"
          clearable
          filterable
          placeholder="请选择所属机构"
        />
      </el-form-item> -->
    </el-form>
    <template #footer>
      <el-button @click="submitForm" type="primary" :disabled="formLoading">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>

<script setup lang="ts">
import { AdminBankinfoApi, AdminBankinfoVO } from '@/api/backend/adminbankinfo'
import * as DeptApi from '@/api/system/dept'
import { defaultProps, handleTree } from '@/utils/tree'

// 下拉框数据
import { userLists, userListsInit } from '@/utils/dictLists'

/** 系统用户银行卡管理 表单 */
defineOptions({ name: 'AdminBankinfoForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改

// 部门树数据
const deptList = ref<any[]>([])

const formData: any = ref({
  id: undefined,
  aid: undefined,
  adminId: undefined,
  name: undefined,
  mobileNumber: undefined,
  idCard: undefined,
  cardNumber: undefined,
  bankName: undefined,
  amount: undefined,
  isDefault: '否',
  isNotused: '否',
})

const formRules = reactive({
  adminId: [{ required: true, message: '用户不能为空', trigger: 'blur' }],
  name: [{ required: true, message: '开户名不能为空', trigger: 'blur' }],
  cardNumber: [{ required: true, message: '银行卡号不能为空', trigger: 'blur' }],
  idCard: [{ required: true, message: '身份证号不能为空', trigger: 'blur' }],
  bankName: [{ required: true, message: '开户行不能为空', trigger: 'blur' }],
  mobileNumber: [{ required: true, message: '手机号不能为空', trigger: 'blur' }],
  amount: [{ required: true, message: '结佣额度不能为空', trigger: 'blur' }],
  isNotused: [{ required: true, message: '是否停用不能为空', trigger: 'blur' }],
  isDefault: [{ required: true, message: '是否默认不能为空', trigger: 'blur' }]
})

const formRef = ref() // 表单 Ref

// 加载部门树数据
const loadDeptTree = async () => {
  const data = await DeptApi.getDropList()
  deptList.value = handleTree(data)
}

// 获取当前用户的所属机构
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()
/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  // 下拉框数据实时更新
  userListsInit()

  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()

  // 加载部门树和用户列表
  await Promise.all([loadDeptTree()])

  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await AdminBankinfoApi.getAdminBankinfo(id)
    } finally {
      formLoading.value = false
    }
  } else {
    formData.value.orgId = userStore.user.deptId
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
    const data = formData.value as unknown as AdminBankinfoVO
    if (formType.value === 'create') {
      await AdminBankinfoApi.createAdminBankinfo(data)
      message.success(t('common.createSuccess'))
    } else {
      await AdminBankinfoApi.updateAdminBankinfo(data)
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
    adminId: undefined,
    name: undefined,
    mobileNumber: undefined,
    idCard: undefined,
    cardNumber: undefined,
    bankName: undefined,
    amount: undefined,
    isDefault: '否',
    isNotused: '否',
    orgId: undefined
  }
  formRef.value?.resetFields()
}
</script>
