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
        @click="downloadTemplate('积分认领模板.xlsx', '/files/积分认领模板.xlsx')"
        >积分认领模板.xlsx</span
      ><br />
      2，导入的Excel中必须要有模版中提供的表头，非必填项可不填！<br />
      3，Excel表格中的数据不能含有公式和特殊字符！<br />
      4，Excel表格数据中数字默认保存2位小数，超出2位小数自动四舍五入！</p
    >

    <!-- 列表 -->
    <ql-table2 :data="tableData" :tableColumn="tableColumn" :tableConfig="tableConfig">
      <!-- 核对状态 -->
      <template #reason="{ scope }">
        <span :class="{ red: scope.reason !== '校验成功' }">{{ scope.reason }}</span>
      </template>
    </ql-table2>
  </ContentWrap>
</template>
<script setup lang="ts">
import { downloadTemplate } from '@/utils/download'
import { dateFormatter2 } from '@/utils/formatTime'
import { ImportinApi } from '@/api/points/index'

defineOptions({ name: 'PointsUnclaimImport' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const loading = ref(false) // 表单的加载中：1）修改时的数据加载；2）提交的按钮禁用
const tableData = ref([])

// 列表显示列
const tableColumn = ref([
  { label: '姓名', prop: 'exchangePayee', minWidth: '140' },
  { label: '用户身份标识', prop: 'exchangePhone', minWidth: '150' },
  { label: '用户证件识别码', prop: 'idCard', minWidth: '200' },
  { label: '车牌号', prop: 'plateNo', minWidth: '180' },
  { label: '银行卡号', prop: 'exchangeCardNumber', minWidth: '200' },
  { label: '开户行', prop: 'exchangeBank', minWidth: '150' },
  { label: '保单积分', prop: 'premium', minWidth: '150' },
  { label: '保险积分(净)', prop: 'policyScore', minWidth: '150' },
  { label: '后补积分(净)', prop: 'policyExtraScore', minWidth: '150' },
  { label: '合计积分', prop: 'settleAmount', minWidth: '150' },
  { label: '上传清单时间', prop: 'signingDate', formatter: dateFormatter2, minWidth: '150' },
  { label: '机构编号', prop: 'orgId', minWidth: '150' },
  { label: '失败原因', slot: 'reason', minWidth: '260' }
])

// 列表配置
const tableConfig = ref({
  btnSlot: 'btnSlot',
  isCanFilter: true,
  isCanSelect: false,
  loading: loading,
  apiKey: 'points-unclaim',
  isPage: false
})

/** 导入列表 */
const uploadFile = async (option) => {
  if (option.file) {
    const data = new FormData()
    data.append('file', option.file)
    const res = await ImportinApi.importPoints(data)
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
