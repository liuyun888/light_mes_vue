<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="900">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="160px"
    >
      <el-row :gutter="20">
        <el-col :span="12">
          <el-form-item label="机构ID" prop="orgNum">
            <el-input v-model="formData.orgNum" placeholder="请输入机构ID" disabled />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="机构类型" prop="orgType">
            <el-select v-model="formData.orgType" clearable filterable placeholder="请选择机构类型">
              <el-option
                v-for="dict in getStrDictOptions(DICT_TYPE.ORG_TYPE)"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="机构名称" prop="name">
            <el-input v-model="formData.name" placeholder="请输入机构名称" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="机构代码" prop="orgCode">
            <el-input v-model="formData.orgCode" placeholder="请输入机构代码" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="机构简称" prop="orgShortname">
            <el-input v-model="formData.orgShortname" placeholder="请输入机构简称" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="上级机构" prop="parentId">
            <el-tree-select
              v-model="formData.parentId"
              :data="deptTree"
              :props="defaultProps"
              check-strictly
              default-expand-all
              placeholder="请选择上级机构"
              value-key="deptId"
              :disabled="formData.parentId == 0"
              filterable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="机构顺序" prop="sort">
            <el-input-number
              v-model="formData.sort"
              :min="formData.sort == 0 ? 0 : 1"
              controls-position="right"
              :disabled="formData.parentId == 0"
              class="!w-240px"
            />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="所属地区" prop="orgArea">
            <ql-area-link :formData="formData" @change-area="changeArea" />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="机构地址" prop="orgAddress">
            <el-input v-model="formData.orgAddress" placeholder="请输入机构地址" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系人" prop="contactName">
            <el-input v-model="formData.contactName" placeholder="请输入联系人" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="联系电话" prop="contactPhone">
            <el-input
              v-model="formData.contactPhone"
              maxlength="11"
              placeholder="请输入联系电话"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="是否停用" prop="status">
            <el-radio-group v-model="formData.status">
              <el-radio :value="1">是</el-radio>
              <el-radio :value="0">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 大额限制 -->
      <el-row>
        <el-col :span="12">
          <el-form-item label="是否大额限制" prop="isCostLimit">
            <el-radio-group v-model="formData.isCostLimit">
              <el-radio :value="1">是</el-radio>
              <el-radio :value="0">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12" v-if="formData.isCostLimit == 1">
          <el-form-item label="大额限制" prop="costLimit">
            <el-input-number
              v-model="formData.costLimit"
              min="0"
              placeholder="请输入大额限制"
              class="!w-1/1"
              clearable
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="权益金额校验限制值" prop="costLimitAmount">
            <el-input-number
              v-model="formData.costLimitAmount"
              placeholder="请输入权益金额校验限制值"
              clearable
              :min="0"
              class="!w-1/1"
            />
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="权益金额校验比较关系" prop="costLimitComparison">
            <el-radio-group v-model="formData.costLimitComparison">
              <el-radio value="GT">大于</el-radio>
              <el-radio value="GTE">大于等于</el-radio>
              <el-radio value="EQ">等于</el-radio>
              <el-radio value="LTE">小于等于</el-radio>
              <el-radio value="LT">小于</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
      </el-row>
      <!-- 二级机构可以下发余额 -->
      <el-row v-if="orgLen === 3 || orgLen === 4 || orgLen === 5">
        <el-col :span="12">
          <el-form-item label="机构余额" prop="institutionalBalance">
            <el-input-number
              v-model="formData.institutionalBalance"
              :min="0"
              maxlength="16"
              placeholder=""
              controls-position="right"
              clearable
              class="!w-240px"
              disabled
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="授信额度" prop="creditLimit">
            <el-input-number
              v-model="formData.creditLimit"
              :min="0"
              maxlength="16"
              placeholder=""
              controls-position="right"
              clearable
              class="!w-240px"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="授信余额" prop="creditBalance">
            <el-input-number
              v-model="formData.creditBalance"
              :min="0"
              maxlength="16"
              placeholder=""
              controls-position="right"
              clearable
              class="!w-240px"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12" v-if="orgLen === 5">
          <el-form-item label="返还余额给二级机构">
            <el-button type="primary" @click="returnCreditBalance">返还</el-button>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="授信额度校验" prop="enableCreditBalance">
            <el-radio-group v-model="formData.enableCreditBalance">
              <el-radio value="是">是</el-radio>
              <el-radio value="否">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="修改授信余额">
            <el-radio-group v-model="modifyCreditBalance">
              <el-radio :value="0">是</el-radio>
              <el-radio :value="1">否</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="财务业务类型" prop="businessTypeId">
            <el-radio-group v-model="formData.businessTypeId">
              <el-radio :value="152">垫资</el-radio>
              <el-radio :value="151">预付款</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="余额预警限" prop="alertPercentage">
            <el-input-number
              v-model="formData.alertPercentage"
              :min="0"
              maxlength="16"
              placeholder=""
              controls-position="right"
              clearable
              class="!w-240px"
            />
            <span class="ml-5">余额剩余达到当前百分比时弹出警告</span>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="利润点" prop="profitPoints">
            <el-input-number
              v-model="formData.profitPoints"
              :min="0"
              maxlength="16"
              placeholder=""
              controls-position="right"
              clearable
              class="!w-240px"
            />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="授信期限(天)" prop="creditTerm">
            <el-input-number
              v-model="formData.creditTerm"
              :min="0"
              maxlength="16"
              placeholder=""
              controls-position="right"
              clearable
              class="!w-240px"
            />
          </el-form-item>
        </el-col>
        <!-- 二级机构可以下发余额 -->
      </el-row>
      <el-row>
        <el-col :span="12">
          <el-form-item label="价值抵扣合并支付" prop="mergePay">
            <el-radio-group v-model="formData.mergePay">
              <el-radio
                v-for="dict in getBoolDictOptions(DICT_TYPE.INFRA_BOOLEAN_STRING)"
                :key="dict.value"
                :value="dict.value"
              >
                {{ dict.label }}
              </el-radio>
            </el-radio-group>
          </el-form-item>
        </el-col>
        <el-col :span="24">
          <el-form-item label="秘钥AppSecret" prop="appSecret">
            <div style="display: flex; width: 100%">
              <el-input v-model="formData.appSecret" placeholder="请输入秘钥" disabled />
              <el-button type="primary" @click="createappSecret">生成秘钥</el-button>
            </div>
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="首页标题" prop="indexTitle">
            <el-input v-model="formData.indexTitle" placeholder="请输入首页标题" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="备案号" prop="beianNumber">
            <el-input v-model="formData.beianNumber" placeholder="请输入备案号" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="版权" prop="copyright">
            <el-input v-model="formData.copyright" placeholder="请输入版权" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="开户名" prop="cardName">
            <el-input v-model="formData.cardName" placeholder="请输入开户名" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="开户行" prop="bankName">
            <el-input v-model="formData.bankName" placeholder="请输入开户行" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12">
          <el-form-item label="卡号" prop="cardNumber">
            <el-input v-model="formData.cardNumber" placeholder="请输入卡号" clearable />
          </el-form-item>
        </el-col>
        <el-col :span="12" v-if="isShowUrl">
          <el-form-item label="域名" prop="url">
            <el-input v-model="formData.url" placeholder="请输入域名" clearable />
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <template #footer>
      <el-button type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE, getBoolDictOptions, getStrDictOptions } from '@/utils/dict'
import { defaultProps, handleTree } from '@/utils/tree'
import * as DeptApi from '@/api/system/dept'
import * as UserApi from '@/api/system/user'
import { CommonStatusEnum } from '@/utils/constants'
import { FormRules } from 'element-plus'
import { CACHE_KEY, useCache } from '@/hooks/web/useCache'
const { wsCache } = useCache()

defineOptions({ name: 'SystemDeptForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const userInfo = wsCache.get(CACHE_KEY.USER)
const roleIds = userInfo.roleIds
const isShowUrl = roleIds.indexOf(1) > -1

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref<Partial<DeptApi.DeptDetailVO>>({})
const formRules = reactive<FormRules>({
  name: [{ required: true, message: '机构名称不能为空', trigger: 'blur' }],
  parentId: [{ required: true, message: '上级机构不能为空', trigger: 'change' }],
  sort: [{ required: true, message: '显示排序不能为空', trigger: 'blur' }],
  status: [{ required: true, message: '状态不能为空', trigger: 'change' }],
  orgShortname: [{ required: true, message: '机构简称不能为空', trigger: 'blur' }],
  orgCode: [{ required: true, message: '机构代码不能为空', trigger: 'blur' }],
  orgType: [{ required: true, message: '机构类型不能为空', trigger: 'change' }],
  // orgAddress: [{ required: true, message: '机构地址不能为空', trigger: 'blur' }],
  // orgArea: [{ required: true, message: '所属地区不能为空', trigger: 'change' }],
  cardName: [{ required: true, message: '开户名不能为空', trigger: 'blur' }],
  cardNumber: [{ required: true, message: '卡号不能为空', trigger: 'blur' }],
  bankName: [{ required: true, message: '开户行不能为空', trigger: 'blur' }]
  // contactName: [{ required: true, message: '联系人不能为空', trigger: 'blur' }],
  // contactPhone: [
  //   { required: true, message: '联系电话不能为空', trigger: 'blur' },
  // { pattern: /^1[3|4|5|6|7|8|9][0-9]\d{8}$/, message: '请输入正确的手机号码', trigger: 'blur' }
  // ]
})
const formRef = ref() // 表单 Ref
const deptTree = ref() // 树形结构
const userList = ref<UserApi.UserVO[]>([]) // 用户列表
const modifyCreditBalance = ref(1) // 是否修改授信余额-默认值否

/** 打开弹窗 */
const orgLen = ref(0)
const open = async (type: string, id?: number) => {
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await DeptApi.getDept(id)
      formData.value.isCostLimit = 0
      formData.value.status = 0
      orgLen.value = formData.value.orgPath ? formData.value.orgPath.split('/').length : 0
    } finally {
      formLoading.value = false
    }
  } else {
    const data = await DeptApi.getUserDept()
    orgLen.value = data.orgPath ? data.orgPath.split('/').length : 0
    if (orgLen.value == 4 || orgLen.value == 5) {
      formData.value.institutionalBalance = 0
    }
    formData.value.isCostLimit = 0
    formData.value.status = 0
  }
  // 获得用户列表
  userList.value = await UserApi.getSimpleUserList()
  // 获得部门树
  await getTree()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 生成秘钥 */
const createappSecret = async () => {
  if (formData.value.id) {
    const data = await UserApi.generateSecret(formData.value.id)
    formData.value.appSecret = data
  } else {
    message.error('请先生成机构')
  }
}

/** 修改所属地区 */
const changeArea = (p, c, r) => {
  formData.value.orgProvince = p
  formData.value.orgCity = c
  formData.value.orgArea = r
}

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调
const submitForm = async () => {
  // 校验表单
  if (!formRef) return
  const valid = await formRef.value.validate()
  if (!valid) return
  // 提交请求
  formLoading.value = true
  try {
    const data = formData.value as unknown as DeptApi.DeptVO
    if (formType.value === 'create') {
      await DeptApi.createDept(data)
      message.success(t('common.createSuccess'))
    } else {
      await DeptApi.updateDept(data)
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
  formData.value = {}
  formRef.value?.resetFields()
}

/** 返还余额给二级机构 */
const returnCreditBalance = async () => {
  const id = formData.value.id ? formData.value.id : 0
  await DeptApi.returnCreditBalance(id)
  message.success('返还成功')
  dialogVisible.value = false
}

/** 获得部门树 */
const getTree = async () => {
  deptTree.value = []
  const data = await DeptApi.getDropList()
  // let dept: Tree = { id: 0, name: '顶级部门', children: [] }
  // dept.children = handleTree(data)
  // deptTree.value.push(dept)
  deptTree.value = handleTree(data)
}
</script>
