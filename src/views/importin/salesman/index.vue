<template>
  <ContentWrap>
    <el-upload
      action=""
      ref="upload"
      :limit="1"
      :http-request="uploadFile"
      :show-file-list="false"
      :on-success="handleAvatarSuccess"
      style="width: 50%"
    >
      <template #trigger>
        <el-button type="primary">选择导入文件</el-button>
      </template>
    </el-upload>
    <p class="red"
      >注：<br />
      1，下载导入模板:
      <span
        class="blue"
        @click="downloadTemplate('业务员导入模板.xlsx', '/files/业务员导入模板.xlsx')"
        >业务员导入模板.xlsx</span
      ><br />
      2，导入的Excel中必须要有模版中提供的表头，非必填项可不填<br />
      3，Excel表格中的数据不能含有公式和特殊字符<br />
      4，只有数据全部核对正常才能导入成功，核对结果请查看【核对状态】一列！<br />
      5，如果部分数据核对异常，请修改数据后重新载入。</p
    >

    <!-- 列表 -->
    <ql-table3 :data="tableData" :tableColumn="tableColumn" :tableConfig="tableConfig">
      <!-- 核对状态 -->
      <template #reason="{scope}">
        <span :class="{'red': scope.reason !== '校验成功'}">{{ scope.reason }}</span>
      </template>
    </ql-table3>
  </ContentWrap>
</template>
<script setup lang="ts">
import { downloadTemplate } from '@/utils/download'
import { dateFormatter } from '@/utils/formatTime'
import { ImportinApi, BankStatementVO } from '@/api/importin/index'

defineOptions({ name: 'BankStatement' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const loading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const tableData = ref([])

// 列表显示列
const tableColumn = ref([
  { label: '核对状态', slot: 'reason', minWidth: '260' },
  { label: '归属机构', prop: 'orgShortName', minWidth: '160' },
  { label: '登录名', prop: 'loginName', minWidth: '180' },
  { label: '姓名', prop: 'name', minWidth: '140' },
  { label: '身份证号', prop: 'idCard', minWidth: '180' },
  { label: '手机号', prop: 'mobileNumber', minWidth: '150' },
  { label: '开户行', prop: 'bankName', minWidth: '150' },
  { label: '银行卡号', prop: 'cardNumber', minWidth: '200' },
  { label: '是否组长', prop: 'isGroup', minWidth: '120' },
  { label: '组长身份证号', prop: 'groupIdCard', minWidth: '180' },
  { label: '借用额度', prop: 'amount', minWidth: '150' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading: loading,
  apiKey: 'importin-salesman',
  isPage: false
})

/** 导入列表 */
const uploadFile = async (option) => {
  if (option.file) {
    const data = new FormData()
    data.append('file', option.file)
    const res = await ImportinApi.importSalesman(data)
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
    const msg = res.data.failureList.length == 0 && res.data.successList.length > 0 ? `导入成功${res.data.successList.length}条；导入失败${res.data.failureList.length}条` : '导入失败'
    message.alertSuccess(msg)
  }
}

/** 解决上传文件只允许上传一次的问题 */
const upload = ref()
const handleAvatarSuccess = (res, file) => {
  upload.value.clearFiles() //上传成功之后清除历史记录
}

/** 初始化 **/
onMounted(() => {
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
