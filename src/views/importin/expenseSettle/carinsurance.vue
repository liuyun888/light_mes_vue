<template>
  <ContentWrap>
    <el-form :inline="true" label-width="68px" v-hasPermi="['importin:expensesettle:import']">
      <el-row :gutter="20">
        <el-col :lg="6" :sm="24">
          <el-form-item label="导入年份" prop="tableYear">
            <el-date-picker
              v-model="tableYear"
              type="year"
              :default-value="currentYear"
              class="!w-220px ml-10px"
              :clearable="false"
              :disabled-date="disabledDate"
              placeholder="请选择导入年份"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="6" :sm="24">
          <el-form-item label="所属机构" prop="orgId">
            <el-tree-select
              v-model="orgId"
              :data="deptList"
              :props="defaultProps"
              check-strictly
              node-key="id"
              clearable
              filterable
              placeholder="请选择所属机构"
              class="!w-240px"
            />
          </el-form-item>
        </el-col>
        <el-col :lg="6" :sm="24">
          <el-form-item label="保险品牌" prop="policyBrandId">
            <el-select
              v-model="policyBrandId"
              placeholder="请选择保险品牌"
              class="!w-240px"
              filterable
              clearable
              @change="handleChangePolicyBrand"
            >
              <el-option
                :label="item.name"
                :value="item.id"
                v-for="(item, index) of policyBrandLists"
                :key="index"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :lg="6" :sm="24">
          <el-form-item label="保险公司" prop="policyCompanyId">
            <el-select
              v-model="policyCompanyId"
              placeholder="请选择保险公司"
              class="!w-240px"
              filterable
              clearable
            >
              <el-option
                :label="item.name"
                :value="item.id"
                v-for="(item, index) of policyBrandComLists"
                :key="index"
              />
            </el-select>
          </el-form-item>
        </el-col>
        <el-col :lg="6" :sm="24">
          <el-form-item label="业务类型" prop="costType">
            <el-select v-model="costType" placeholder="请选择业务类型" class="!w-240px" clearable>
              <el-option
                v-for="dict in getStrDictOptions('business_type')"
                :key="dict.value"
                :label="dict.label"
                :value="dict.value"
              />
            </el-select>
          </el-form-item>
        </el-col>
      </el-row>
      <el-row :gutter="20">
        <el-col :span="24">
          <el-form-item>
            <el-upload
              ref="upload"
              action=""
              :limit="1"
              :http-request="uploadFile"
              :show-file-list="false"
              :on-success="handleAvatarSuccess"
              style="width: 100%"
            >
              <template #trigger>
                <el-button
                  type="primary"
                  :disabled="!tableYear || !orgId || !policyBrandId || !costType"
                  >选择导入文件</el-button
                >
              </template>
            </el-upload>
          </el-form-item>
        </el-col>
      </el-row>
    </el-form>
    <!-- 上传文件展示 -->
    <el-table :data="fileList" border class="ql-table" style="width: 50%">
      <el-table-column prop="name" label="文件名" min-width="200" />
      <el-table-column label="大小" min-width="120">
        <template #default="{ row }"> {{ row.size }}k </template>
      </el-table-column>
      <el-table-column label="校验结果" min-width="200">
        <template #default>
          校验成功<strong class="blue">{{ tableDataSus.length }}</strong
          >条， 校验失败<strong class="red">{{ tableDataFail.length }}</strong
          >条
        </template>
      </el-table-column>
    </el-table>
    <p class="red mt-5"
      >注：<br />
      1，下载导入模板:
      <span
        class="blue"
        @click="downloadTemplate('业务费用结算导入模板.xlsx', '/files/业务费用结算导入模板.xlsx')"
        >业务费用结算导入模板.xlsx</span
      ><br />
      2，导入的Excel中必须要有模版中提供的表头，非必填项可不填<br />
      3，Excel表格中的数据不能含有公式和特殊字符;导入以模板中填写的“保险公司”为准，如模板中未填写保险公司则以“默认保险公司”为准！<br />
      4，Excel表格数据中数字默认保存2位小数，超出2位小数自动四舍五入！</p
    >

    <!-- 列表 -->
    <ql-table3 :data="tableData" :tableColumn="tableColumn" :tableConfig="tableConfig">
      <!-- 导入状态 -->
      <template #reason="{ scope }">
        <span :class="{ red: scope.reason !== '校验成功' }">{{ scope.reason }}</span>
      </template>
    </ql-table3>
    <p class="mt-2" style="text-align: right"
      >总条数：{{ tableData.length }} &nbsp; 权益价值总金额：{{
        tableData
          .map((item) => item.rightAmount)
          .reduce((accumulator, currentValue) => accumulator + currentValue, 0)
      }}</p
    >
  </ContentWrap>
</template>
<script setup lang="ts">
import dayjs from 'dayjs'
import { downloadTemplate } from '@/utils/download'
import { DICT_TYPE, getStrDictOptions } from '@/utils/dict'
import { dateFormatter2 } from '@/utils/formatTime'
import * as DeptApi from '@/api/system/dept'
import { ImportinApi } from '@/api/importin/index'
import { defaultProps, handleTree } from '@/utils/tree'
import { disabledDate } from '@/utils/disabledDate'

defineOptions({ name: 'CarInsurance' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const currentYear = new Date()
const [tableYear, orgId, policyBrandId, policyCompanyId, costType] = [
  ref(currentYear),
  ref(),
  ref(),
  ref(),
  ref()
]

const loading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const tableData = ref([])
const [tableDataSus, tableDataFail] = [ref([]), ref([])]
// 部门树数据
const deptList = ref<any[]>([])
// 加载部门树数据
const loadDeptTree = async () => {
  const data = await DeptApi.getDropList()
  deptList.value = handleTree(data)
}

// 获取当前用户的所属机构
import { useUserStore } from '@/store/modules/user'
const userStore = useUserStore()
orgId.value = userStore.user.deptId

// 列表显示列
const tableColumn = ref([
  { label: '业务员', prop: 'salesman', minWidth: '130' },
  { label: '账户名', prop: 'refundPayee', minWidth: '130' },
  { label: '单证号', prop: 'policyNo', minWidth: '200' },
  { label: '导入状态', slot: 'reason', minWidth: '200' },
  { label: '险种', prop: 'typeOfInsurance', minWidth: '140' },
  { label: '车牌号码', prop: 'plateNo', minWidth: '150' },
  { label: '车架号', prop: 'vin', minWidth: '200' },
  { label: '投保人', prop: 'policyHolder', minWidth: '120' },
  { label: '被保人', prop: 'insured', minWidth: '120' },
  { label: '签单日期', prop: 'signingDate', formatter: dateFormatter2, minWidth: '170' },
  { label: '起保日期', prop: 'policyDate', formatter: dateFormatter2, minWidth: '170' },
  { label: '保费', prop: 'premium', minWidth: '120' },
  { label: '预收保费', prop: 'prePremium', minWidth: '120' },
  { label: '结费比例', prop: 'refundRate', minWidth: '120' },
  { label: '结费比例是否含税', prop: 'refundIsTaxIncluded', minWidth: '170' },
  { label: '附加费比例', prop: 'surchargeRate', minWidth: '150' },
  { label: '附加费比例是否含税', prop: 'surchargeIsTaxIncluded', minWidth: '170' },
  { label: '附加费', prop: 'surchargeAmount', minWidth: '150' },
  { label: '车船费', prop: 'fareAmount', minWidth: '150' },
  { label: '车船税结费比例', prop: 'fareRate', minWidth: '170' },
  { label: '手续费比例', prop: 'serviceRate', minWidth: '150' },
  { label: '手续费比例是否含税', prop: 'serviceIsTaxIncluded', minWidth: '170' },
  { label: '税手续费比例', prop: 'taxServiceRate', minWidth: '150' },
  { label: '附加手续费比例', prop: 'surchargeServiceRate', minWidth: '150' },
  {
    label: '附加手续费比例是否含税',
    prop: 'surchargeServiceIsTaxIncluded',
    minWidth: '170',
    showOverflowTooltip: true
  },
  { label: '附加税手续费比例', prop: 'surchargeTaxServiceRate', minWidth: '170' },
  { label: '快递费', prop: 'expressAmount', minWidth: '120' },
  { label: '业务内勤', prop: 'officeName', minWidth: '120' },
  { label: '出险次数', prop: 'policyNum', minWidth: '120' },
  { label: '新车购置价', prop: 'carPrice', minWidth: '120' },
  { label: '是否过户', prop: 'isChangeOwner', minWidth: '120' },
  { label: '承保类型', prop: 'policyType', minWidth: '120' },
  { label: '使用性质', prop: 'useFunction', minWidth: '120' },
  { label: '单双保', prop: 'oddevenPolicy', minWidth: '120' },
  { label: '品牌型号', prop: 'carBrand', minWidth: '120' },
  { label: '车辆种类', prop: 'carType', minWidth: '120' },
  { label: '保险公司', prop: 'policyCompany', minWidth: '150' },
  { label: '权益名称', prop: 'rightName', minWidth: '120' },
  { label: '权益价值', prop: 'rightAmount', minWidth: '120' },
  { label: '兑换人手机号', prop: 'exchangePhone', minWidth: '150' },
  { label: '兑换人姓名', prop: 'exchangePayee', minWidth: '150' },
  { label: '兑换人身份证号', prop: 'exchangeIdCard', minWidth: '200' },
  { label: '兑换人银行卡号', prop: 'exchangeCardNumber', minWidth: '200' },
  { label: '兑换人开户行', prop: 'exchangeBank', minWidth: '150' },
  { label: '互联网标识', prop: 'networkSign', minWidth: '150' },
  { label: '涉农标识', prop: 'farmSign', minWidth: '150' },
  { label: '标的类型', prop: 'objectType', minWidth: '150' },
  { label: '渠道推广类型', prop: 'channelType', minWidth: '150' },
  { label: '渠道推广费用', prop: 'channelAmount', minWidth: '150' },
  { label: '是否一单一议', prop: 'isSingle', minWidth: '150' },
  { label: '开票凭证号', prop: 'invoiceNumber', minWidth: '200' },
  { label: '付款凭证号', prop: 'payNumber', minWidth: '200' },
  { label: '备注', prop: 'remark', minWidth: '150' },
  {
    label: '导入时间',
    prop: 'createTime',
    formatter: dateFormatter2,
    minWidth: '170',
    showOverflowTooltip: true
  }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading: loading,
  apiKey: 'expense-settle-car',
  isPage: false
})

/** 导入列表 */
import type { UploadUserFile } from 'element-plus'
const fileList = ref<UploadUserFile[]>([])
const uploadFile = async (option) => {
  if (option.file) {
    const data = new FormData()
    data.append('tableYear', dayjs(tableYear.value).format('YYYY'))
    data.append('orgId', orgId.value)
    data.append('policyBrandId', policyBrandId.value)
    data.append('policyCompanyId', policyCompanyId.value)
    data.append('costType', costType.value)
    data.append('file', option.file)
    const res = await ImportinApi.importExpenseSettle(data)
    const newData: any = []
    for (let i = 0; i < res.data.successList.length; i++) {
      const modules = res.data.successList[i]
      newData.push({
        ...modules,
        reason: '校验成功'
      })
    }
    for (let i = 0; i < res.data.failureList.length; i++) {
      const modules = res.data.failureList[i]
      newData.push({
        ...modules.item,
        reason: modules.reason
      })
    }
    tableData.value = newData
    tableDataSus.value = res.data.successList
    tableDataFail.value = res.data.failureList
    const msg =
      res.data.failureList.length == 0 && res.data.successList.length > 0
        ? `导入成功${res.data.successList.length}条；导入失败${res.data.failureList.length}条`
        : '导入失败'
    message.alertSuccess(msg)
  }
}

/** 解决上传文件只允许上传一次的问题 */
const upload = ref()
const handleAvatarSuccess = (res, file) => {
  const fileArr = [file]
  fileList.value = fileArr
  upload.value.clearFiles() //上传成功之后清除历史记录
}

/** 下拉框数据 */
import {
  policyBrandLists,
  policyBrandListsInit,
  policyBrandComLists,
  changePolicyBrand
} from '@/utils/dictLists'
// 切换保险品牌
const handleChangePolicyBrand = () => {
  policyCompanyId.value = null
  changePolicyBrand(policyBrandId.value)
}

/** 初始化 **/
onMounted(async () => {
  // 下拉框数据实时更新
  policyBrandListsInit()
  // 加载部门树和用户列表
  await Promise.all([loadDeptTree()])
  tableData.value = []
})
</script>
<style lang="scss" scoped>
.red {
  color: red;
  line-height: 1.6;
}
.blue {
  color: #335dc9;
  cursor: pointer;
}
</style>
