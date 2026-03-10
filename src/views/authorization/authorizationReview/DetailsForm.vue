<template>
  <Dialog :title="dialogTitle" v-model="dialogVisible" width="60%">
    <el-descriptions :column="2" border>
      <el-descriptions-item label="真实名字">{{ detailData.name }}</el-descriptions-item>
      <el-descriptions-item label="性别">
        <dict-tag :type="DICT_TYPE.SYSTEM_USER_SEX" :value="detailData.sex" />
      </el-descriptions-item>
      <el-descriptions-item label="年龄">{{ detailData.age }}</el-descriptions-item>
      <el-descriptions-item label="手机">{{ detailData.mobile }}</el-descriptions-item>
      <el-descriptions-item label="电子邮箱">{{ detailData.email }}</el-descriptions-item>
      <el-descriptions-item label="账号生效状态">
        {{ detailData.effectiveStatus === 1 ? '生效' : '未生效' }}
      </el-descriptions-item>
      <el-descriptions-item label="身份证号码">{{ detailData.idCardNumber }}</el-descriptions-item>
      <el-descriptions-item label="身份类型">{{ detailData.identityType }}</el-descriptions-item>
      <el-descriptions-item label="身份证正面">
        <el-image
          v-if="detailData.idCardFront"
          style="width: 150px; height: 150px"
          :src="detailData.idCardFront"
          :preview-src-list="[detailData.idCardFront]"
          fit="cover"
        />
      </el-descriptions-item>
      <el-descriptions-item label="身份证反面">
        <el-image
          v-if="detailData.idCardReverse"
          style="width: 150px; height: 150px"
          :src="detailData.idCardReverse"
          :preview-src-list="[detailData.idCardReverse]"
          fit="cover"
        />
      </el-descriptions-item>
      <el-descriptions-item label="拟开展业务">{{
        detailData.businessOperation
      }}</el-descriptions-item>
      <el-descriptions-item label="授权编码">{{
        detailData.authorizationCode
      }}</el-descriptions-item>
      <el-descriptions-item label="有效期开始日期">{{
        detailData.validityBegin
      }}</el-descriptions-item>
      <el-descriptions-item label="有效期结束日期">{{
        detailData.validityEnd
      }}</el-descriptions-item>

      <el-descriptions-item label="账号业务状态">
        <span v-if="detailData.businessStatus === 0">待完善个人信息</span>
        <span v-else-if="detailData.businessStatus === 1">授权待审批</span>
        <span v-else-if="detailData.businessStatus === 2">已授权</span>
        <span v-else-if="detailData.businessStatus === 3">续期待审批</span>
        <span v-else-if="detailData.businessStatus === 4">已续期</span>
        <span v-else-if="detailData.businessStatus === 5">已过期</span>
        <span v-else-if="detailData.businessStatus === 6">已取消</span>
      </el-descriptions-item>
      <el-descriptions-item label="待审批状态">
        <span v-if="detailData.pendingApproveStatus === 1">无需审批</span>
        <span v-else-if="detailData.pendingApproveStatus === 2">待授权审批</span>
        <span v-else-if="detailData.pendingApproveStatus === 3">待续期审批</span>
      </el-descriptions-item>
      <el-descriptions-item label="授权审批状态">
        <span v-if="detailData.authorizationApproveStatus === 1">待审核</span>
        <span v-else-if="detailData.authorizationApproveStatus === 2">通过</span>
        <span v-else-if="detailData.authorizationApproveStatus === 3">拒绝</span>
      </el-descriptions-item>
      <el-descriptions-item label="续期审批状态">
        <span v-if="detailData.renewalApproveStatus === 1">待审核</span>
        <span v-else-if="detailData.renewalApproveStatus === 2">通过</span>
        <span v-else-if="detailData.renewalApproveStatus === 3">拒绝</span>
      </el-descriptions-item>
      <el-descriptions-item label="授权书" v-if="[2, 4].includes(detailData.businessStatus)">
        <el-image
          v-if="detailData.powerOfAttorney"
          style="width: 150px; height: 150px"
          :src="detailData.powerOfAttorney"
          :preview-src-list="[detailData.powerOfAttorney]"
          fit="cover"
        />
      </el-descriptions-item>
      <el-descriptions-item label="授权机构">
        <div v-if="detailData.authorizationDeptList">
          <span v-for="(item, index) in detailData.authorizationDeptList" :key="index">
            <el-text>{{ item.name }}</el-text>
            <el-text v-if="index < detailData.authorizationDeptList.length - 1"> 、 </el-text>
          </span>
        </div>
      </el-descriptions-item>
      <el-descriptions-item label="资质证书">
        <div
          v-if="
            detailData.professionalQualificationList &&
            detailData.professionalQualificationList.length > 0
          "
        >
        </div>
        <el-image
          v-for="(item, index) in detailData.professionalQualificationList"
          :key="index"
          style="width: 150px; height: 150px"
          :src="item"
          :preview-src-list="[item]"
          fit="cover"
        />
      </el-descriptions-item>
    </el-descriptions>
    <template #footer>
      <el-button
        v-if="[1, 3].includes(detailData.businessStatus)"
        type="success"
        v-hasPermi="['member:user:update']"
        @click="openReview(detailData.businessStatus, detailData.id)"
      >
        <Icon icon="ep:check" class="mr-1" />通过
      </el-button>

      <el-button
        v-if="[1, 3].includes(detailData.businessStatus)"
        type="danger"
        v-hasPermi="['member:user:update']"
        @click="openRefuse(detailData.businessStatus, detailData.id)"
      >
        <Icon icon="ep:close" class="mr-1" />拒绝
      </el-button>

      <el-button
        v-if="[2, 4].includes(detailData.businessStatus)"
        type="warning"
        v-hasPermi="['member:user:update']"
        @click="openCancel(detailData.businessStatus, detailData.id)"
      >
        <Icon icon="ep:circle-close" class="mr-1" />取消授权
      </el-button>

      <el-button
        v-if="[2, 4].includes(detailData.businessStatus)"
        type="primary"
        v-hasPermi="['member:user:update']"
        @click="openAuthorizationDept(detailData.businessStatus, detailData.id)"
      >
        <Icon icon="ep:office-building" class="mr-1" />设置授权机构
      </el-button>

      <el-button
        v-if="[2, 4].includes(detailData.businessStatus)"
        type="primary"
        v-hasPermi="['member:user:update']"
        @click="openDateChange(detailData.businessStatus, detailData.id)"
      >
        <Icon icon="ep:calendar" class="mr-1" />设置授权日期
      </el-button>

      <el-button @click="dialogVisible = false">关 闭</el-button>
    </template>
  </Dialog>

  <ReviewAuthorizationForm ref="reviewFormRef" @success="handleSuccess" />
  <RefuseAuthorizationForm ref="refuseFormRef" @success="handleSuccess" />
  <RevokeAuthorizationForm ref="revokeFormRef" @success="handleSuccess" />
  <DeptChangeForm ref="authorizationDeptFormRef" @success="handleSuccess" />
  <DateChangeForm ref="dateChangeFormRef" @success="handleSuccess" />
</template>

<script setup lang="ts">
import { getIntDictOptions, DICT_TYPE } from '@/utils/dict'
import { AuthorizationApi, AuthorizationLimitVO } from '@/api/authorization/authorizationReview'

// 引入弹窗组件
import RevokeAuthorizationForm from './RevokeAuthorizationForm.vue'
import ReviewAuthorizationForm from './ReviewAuthorizationForm.vue'
import RefuseAuthorizationForm from './RefuseAuthorizationForm.vue'
import DateChangeForm from './DateChangeForm.vue'
import DeptChangeForm from './DeptChangeForm.vue'

/** 转账每月限额 表单 */
defineOptions({ name: 'DetailsForm' })

const { t } = useI18n() // 国际化
const message = useMessage() // 消息弹窗

const dialogVisible = ref(false) // 弹窗的是否展示
const dialogTitle = ref('详情') // 弹窗的标题
const detailData = ref({
  id: undefined,
  mobile: undefined,
  name: undefined,
  sex: undefined,
  age: undefined,
  idCardNumber: undefined,
  idCardFront: undefined,
  idCardReverse: undefined,
  identityType: undefined,
  businessOperation: undefined,
  email: undefined,
  validityBegin: undefined,
  validityEnd: undefined,
  effectiveStatus: undefined,
  businessStatus: undefined,
  pendingApproveStatus: undefined,
  authorizationApproveStatus: undefined,
  renewalApproveStatus: undefined,
  authorizationCode: undefined,
  authorizationRefuseReason: undefined,
  renewalRefuseReason: undefined,
  powerOfAttorney: undefined,
  authorizationDeptList: []
})
let authorizationDeptStr = ref()

/** 打开弹窗 */
const open = async (id: number) => {
  dialogVisible.value = true

  detailData.value.id = id

  // 获取详情
  await getAuthorizationInfo()
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗

/** 提交表单 */
const emit = defineEmits(['success']) // 定义 success 事件，用于操作成功后的回调

/** 详情 */
const getAuthorizationInfo = async () => {
  if (detailData.value.id)
    detailData.value = await AuthorizationApi.getAuthorizatioInfo({ id: detailData.value.id })
  // if (detailData.value.authorizationDeptList) {
  //  const authorizationDeptList  = detailData.value.authorizationDeptList
  //     .map((item) => {
  //       return item.name
  //     })
  //     .join('、')
  //     authorizationDeptStr
  // }
}

/** 操作成功 */
const handleSuccess = async () => {
  // 1. 刷新详情页数据
  getAuthorizationInfo()

  // 2. 通知父组件刷新列表
  emit('success')
}

/** 审核按钮操作 */
const reviewFormRef = ref()
const openReview = async (type: number, id: number) => {
  reviewFormRef.value.open(type, id)
}

/** 拒绝操作 */
const refuseFormRef = ref()
const openRefuse = async (type: number, id: number) => {
  refuseFormRef.value.open(type, id)
}

/** 取消按钮操作 */
const revokeFormRef = ref()
const openCancel = async (type: number, id: number) => {
  revokeFormRef.value.open(type, id)
}

/** 调整授权机构 */
const authorizationDeptFormRef = ref()
const openAuthorizationDept = async (type: number, id: number) => {
  authorizationDeptFormRef.value.open(type, id)
}

/** 日期变更按钮操作 */
const dateChangeFormRef = ref()
const openDateChange = async (type: number, id: number) => {
  dateChangeFormRef.value.open(type, id)
}
</script>
