<template>
  <Dialog v-model="dialogVisible" :title="dialogTitle" width="50%">
    <el-form
      ref="formRef"
      v-loading="formLoading"
      :model="formData"
      :rules="formRules"
      label-width="100px"
    >
      <el-form-item label="页面名称" prop="pageRoute">
        <el-select v-model="formData.pageRoute" placeholder="请选择页面名称" @change="changeName">
          <el-option
            v-for="(item, index) in pageLists"
            :key="index"
            :label="item.name"
            :value="item.id"
          />
        </el-select>
      </el-form-item>
      <el-form-item label="角色" prop="roleId">
        <el-select v-model="formData.roleId" placeholder="请选择角色" clearable filterable>
          <el-option v-for="item in roleList" :key="item.id" :label="item.name" :value="item.id" />
        </el-select>
      </el-form-item>
      <el-form-item label="搜索栏显示" prop="searchColumns">
        <el-transfer
          v-model="formData.searchColumns"
          :titles="['未选', '已选']"
          filterable
          filter-placeholder="请输入关键词"
          :data="searchLists"
          :props="{ label: 'label', key: 'label' }"
          target-order="push"
          @right-check-change="handleCheckR"
        />
        <div class="ql-filter-dialog-btns">
          <el-button type="primary" plain size="small" @click="changeRCheckPos('1', 'search')"
            ><icon-double-up
          /></el-button>
          <el-button type="primary" plain size="small" @click="changeRCheckPos('2', 'search')"
            ><icon-up
          /></el-button>
          <el-button type="primary" plain size="small" @click="changeRCheckPos('3', 'search')"
            ><icon-down
          /></el-button>
          <el-button type="primary" plain size="small" @click="changeRCheckPos('4', 'search')"
            ><icon-double-down
          /></el-button>
        </div>
      </el-form-item>
      <el-form-item label="列显示" prop="displayColumns">
        <el-transfer
          v-model="formData.displayColumns"
          :titles="['未选', '已选']"
          filterable
          filter-placeholder="请输入关键词"
          :data="tableLists"
          :props="{ label: 'label', key: 'label' }"
          target-order="push"
          @right-check-change="handleCheckR2"
        />
        <div class="ql-filter-dialog-btns">
          <el-button type="primary" plain size="small" @click="changeRCheckPos('1', 'table')"
            ><icon-double-up
          /></el-button>
          <el-button type="primary" plain size="small" @click="changeRCheckPos('2', 'table')"
            ><icon-up
          /></el-button>
          <el-button type="primary" plain size="small" @click="changeRCheckPos('3', 'table')"
            ><icon-down
          /></el-button>
          <el-button type="primary" plain size="small" @click="changeRCheckPos('4', 'table')"
            ><icon-double-down
          /></el-button>
        </div>
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button :disabled="formLoading" type="primary" @click="submitForm">确 定</el-button>
      <el-button @click="dialogVisible = false">取 消</el-button>
    </template>
  </Dialog>
</template>
<script lang="ts" setup>
import * as columnConfigApi from '@/api/system/columnConfig'
import * as RoleApi from '@/api/system/role'
import type { TransferKey } from 'element-plus'

defineOptions({ name: 'columnCofigForm' })

const roleList = ref([] as RoleApi.RoleVO[]) // 角色的列表

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗
const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const formType = ref('') // 表单的类型：create - 新增；update - 修改
const formData = ref({
  id: undefined,
  roleId: undefined,
  pageRoute: undefined,
  searchColumns: undefined,
  displayColumns: undefined
})
const formRules = reactive({
  pageRoute: [{ required: true, message: '页面名称不能为空', trigger: 'change' }],
  roleId: [{ required: true, message: '角色不能为空', trigger: 'change' }],
  searchColumns: [{ required: true, message: '搜索栏显示不能为空', trigger: 'change' }],
  displayColumns: [{ required: true, message: '列显示不能为空', trigger: 'change' }]
})
const formRef = ref() // 表单 Ref
const pageLists = [
  {
    id: 'pageRoute1',
    name: '银行流水'
  },
  {
    id: 'pageRoute2',
    name: '交行交易明细'
  }
]
const searchLists = ref([])
const tableLists = ref([])
const searchLists1 = [
  { label: '所属机构' },
  { label: 'ID' },
  { label: '年份' },
  { label: '提现人' },
  { label: '付款凭证号' },
  { label: '对账批次号' },
  { label: '处理状态' },
  { label: '审核状态' },
  { label: '保单号码' },
  { label: '标的号' },
  { label: 'VIN' },
  { label: '提现时间' },
  { label: '到账时间' },
  { label: '签单日期' },
  { label: '审核通过时间' },
  { label: '支付渠道' },
  { label: '回单地址' },
  { label: '类型' },
  { label: '手机号' },
  { label: '证件号码' },
  { label: '银行卡号' },
  { label: '客户凭证号' },
  { label: '金额' },
  { label: '对方流水号' }
]
const tableLists1 = [
  { label: 'ID' },
  { label: '姓名' },
  { label: '身份证号' },
  { label: '金额' },
  { label: '银行卡号' },
  { label: '开户行' },
  { label: '账单状态' },
  { label: '失败原因' },
  { label: '到账时间' },
  { label: '支付渠道' },
  { label: '车牌号' },
  { label: '对方流水号' },
  { label: '对账批次号' },
  { label: '附加费用到账时间' },
  { label: 'AID' },
  { label: '附加信息' },
  { label: '流水类型' },
  { label: '企业凭证号' },
  { label: '审核人' },
  { label: '审核状态' },
  { label: '审核时间' },
  { label: '创建时间' },
  { label: '费用分级' },
  { label: '定时处理状态' },
  { label: '客户凭证号' },
  { label: '是否扣除过机构余额' },
  { label: '会员ID' },
  { label: '手机号' },
  { label: '所属机构简称' },
  { label: '所属机构' },
  { label: '付款凭证号' },
  { label: '标的号' },
  { label: '保单ID' },
  { label: '保单号' },
  { label: '保单类型' },
  { label: '保费' },
  { label: '出单点' },
  { label: '查询次数' },
  { label: '查询返回码' },
  { label: '查询返回信息' },
  { label: '回执批次号' },
  { label: '回执状态' },
  { label: '回单地址' },
  { label: '流水号' },
  { label: '返回码' },
  { label: '返回信息' },
  { label: '业务员' },
  { label: '结算费用到账时间' },
  { label: '签单日期' },
  { label: '更新时间' },
  { label: '操作' }
]
const searchLists2 = [
  { label: '付款银行卡号' },
  { label: '所属机构' },
  { label: '状态' },
  { label: '交易日期' },
  { label: '业务类型' },
  { label: '银行流水号' },
  { label: '流水序号' },
  { label: '账号' },
  { label: '户名' },
  { label: '收支标志' },
  { label: '对方账号' },
  { label: '对方户名' },
  { label: '票据种类' },
  { label: '票据号码' },
  { label: '票据名称' },
  { label: '创建时间' }
]
const tableLists2 = [
  { label: 'ID' },
  { label: '付款银行卡号' },
  { label: '所属机构' },
  { label: '状态' },
  { label: '交易日期' },
  { label: '交易时间' },
  { label: '业务类型' },
  { label: '银行流水号' },
  { label: '流水序号' },
  { label: '账号' },
  { label: '户名' },
  { label: '收支标志' },
  { label: '币种' },
  { label: '交易金额' },
  { label: '可用余额' },
  { label: '对方账号' },
  { label: '对方户名' },
  { label: '对方地址' },
  { label: '对方开户行行号' },
  { label: '对方开户行行名' },
  { label: '票据种类' },
  { label: '票据号码' },
  { label: '票据名称' },
  { label: '票据签发日期' },
  { label: '附言' },
  { label: '备注' },
  { label: '银行接口返回的原始数据' },
  { label: '创建时间' }
]

const handleChangeName = (val1, val2) => {
  formData.value.name = pageLists.filter((item) => item.id == formData.value.pageRoute)
  switch (formData.value.pageRoute) {
    case 'pageRoute1':
      searchLists.value = searchLists1
      tableLists.value = tableLists1
      break
    case 'pageRoute2':
      searchLists.value = searchLists2
      tableLists.value = tableLists2
      break
    default:
      searchLists.value = []
      tableLists.value = []
      break
  }
  formData.value.searchColumns = val1 || []
  formData.value.displayColumns = val2 || []
}

const changeName = () => {
  handleChangeName()
}

/** 打开弹窗 */
const open = async (type: string, id?: number) => {
  roleList.value = await RoleApi.getSimpleRoleList()
  dialogVisible.value = true
  dialogTitle.value = t('action.' + type)
  formType.value = type
  resetForm()
  // 修改时，设置数据
  if (id) {
    formLoading.value = true
    try {
      formData.value = await columnConfigApi.getColumnConfig(id)
      formData.value.searchColumns = JSON.parse(formData.value.searchColumns)
      formData.value.displayColumns = JSON.parse(formData.value.displayColumns)
      handleChangeName(formData.value.searchColumns, formData.value.displayColumns)
    } finally {
      formLoading.value = false
    }
  } else {
    searchLists.value = []
    tableLists.value = []
    formData.value.searchColumns = []
    formData.value.displayColumns = []
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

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
    const data = JSON.parse(
      JSON.stringify(formData.value)
    ) as unknown as columnConfigApi.ColumnConfigVO
    delete data.name
    delete data.roleName
    delete data.transMap
    delete data.createTime
    data.searchColumns = JSON.stringify(data.searchColumns)
    data.displayColumns = JSON.stringify(data.displayColumns)
    if (formType.value === 'create') {
      await columnConfigApi.createColumnConfig(data)
      message.success(t('common.createSuccess'))
    } else {
      await columnConfigApi.updateColumnConfig(data)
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
    roleId: undefined,
    pageRoute: undefined,
    searchColumns: undefined,
    displayColumns: undefined
  }
  formRef.value?.resetFields()
}

// 右侧选中列change
const checkRValues = ref<TransferKey[]>([])
const handleCheckR = (value: TransferKey[]) => {
  checkRValues.value = value
}
const checkRValues2 = ref<TransferKey[]>([])
const handleCheckR2 = (value: TransferKey[]) => {
  checkRValues2.value = value
}

// 从后往前删除右侧选中元素
const deleteCheckR = (checkColumns, val) => {
  const arr1: any = []
  const arr2: any = []
  const checkArr = JSON.parse(JSON.stringify(checkColumns))
  const data = val == 'search' ? checkRValues.value : checkRValues2.value
  for (let i = 0; i < data.length; i++) {
    const item = data[i]
    const index = checkArr.indexOf(item)
    arr1.push({ key: index, label: item })
    arr2.push({ key: index, label: item })
  }
  arr1.sort((a, b) => a.key - b.key) // arr1-正序排列的数组
  arr2.sort((a, b) => b.key - a.key) // arr2-倒序排列的数组
  for (let i = arr1.length - 1; i >= 0; i--) {
    checkArr.splice(arr1[i].key, 1)
  }
  return [arr1, arr2, checkArr]
}

// 调整右侧选中列位置
const changeRCheckPos = (val, data) => {
  let checkColumns: any =
    data == 'search' ? formData.value.searchColumns : formData.value.displayColumns
  switch (val) {
    case '1':
      const arr11 = JSON.parse(JSON.stringify(deleteCheckR(checkColumns, data)[2]))
      const arr12 = JSON.parse(JSON.stringify(deleteCheckR(checkColumns, data)[0]))
      const arr13 = arr12.map((item) => item.label)
      checkColumns = [...arr13, ...arr11]
      break
    case '2':
      const newArray2 = JSON.parse(JSON.stringify(deleteCheckR(checkColumns, data)[2]))
      const i2 =
        deleteCheckR(checkColumns, data)[0][0].key == 0
          ? 0
          : deleteCheckR(checkColumns, data)[0][0].key - 1
      newArray2.splice(i2, 0, ...deleteCheckR(checkColumns, data)[0].map((item) => item.label))
      checkColumns = Array.from(newArray2)
      break
    case '3':
      const newArray3 = JSON.parse(JSON.stringify(deleteCheckR(checkColumns, data)[2]))
      const i3 =
        deleteCheckR(checkColumns, data)[1][0].key == newArray3.length - 1
          ? newArray3.length
          : deleteCheckR(checkColumns, data)[1][0].key -
            deleteCheckR(checkColumns, data)[1].length +
            2
      newArray3.splice(i3, 0, ...deleteCheckR(checkColumns, data)[0].map((item) => item.label))
      checkColumns = Array.from(newArray3)
      break
    case '4':
      const newArray4 = deleteCheckR(checkColumns, data)[2].concat(
        deleteCheckR(checkColumns, data)[0].map((item) => item.label)
      )
      checkColumns = Array.from(newArray4)
      break
    default:
      break
  }
  if (data == 'search') {
    formData.value.searchColumns = checkColumns
  } else {
    formData.value.displayColumns = checkColumns
  }
}
</script>
