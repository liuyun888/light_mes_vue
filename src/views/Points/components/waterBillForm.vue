<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="90%">
    <ql-table :data="tableData" :tableColumn="tableColumn" :tableConfig="tableConfig">
      <!-- 处理状态 -->
      <template #billStatus="{ scope }">
        <dict-tag
          :type="'bill_status'"
          :value="scope.billStatus"
          :showType="true"
          :textColor="'#464648'"
        />
      </template>
      <!-- 审核状态 -->
      <template #confirmStatus="{ scope }">
        <dict-tag
          :type="'policy_audit_status'"
          :value="scope.confirmStatus"
          :showType="true"
          :textColor="'#464648'"
        />
      </template>
    </ql-table>
  </Dialog>
</template>
<script setup lang="ts">
import { CxCarPolicyApi } from '@/api/backend/cxcarpolicy'

defineOptions({ name: 'WaterBillForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('') // 弹窗的标题
const formLoading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const tableData = ref([])

// 列表显示列
const tableColumn = ref([
  { label: 'ID', prop: 'id', minWidth: '100' },
  { label: '姓名', prop: 'name', minWidth: '150' },
  { label: '证件号码', prop: 'idCard', minWidth: '180' },
  { label: '手机号', prop: 'mobileNumber', minWidth: '150' },
  { label: '银行', prop: 'bankName', minWidth: '200' },
  { label: '银行卡号', prop: 'cardNumber', minWidth: '200' },
  { label: '金额', prop: 'amount', minWidth: '150' },
  { label: '流水类型', prop: 'billType', minWidth: '150' },
  { label: '处理状态', slot: 'billStatus', minWidth: '150' },
  { label: '审核状态', slot: 'confirmStatus', minWidth: '150' },
  { label: '失败原因', prop: 'failReason', minWidth: '300' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: false,
  isCanSelect: false,
  loading: formLoading,
  isPage: false
})

/** 打开弹窗 */
const open = async (id: any) => {
  dialogVisible.value = true
  dialogTitle.value = t('银行流水信息')
  formLoading.value = true
  try {
    tableData.value = await CxCarPolicyApi.getPolicyBillCxCarPolicy({ policyNo: id })
  } finally {
    formLoading.value = false
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗
</script>
