<template>
  <Dialog v-model="dialogVisible" :max-height="500" :scroll="true" :title="detailData.title" class="message-detail">
    <p class="main">{{detailData.content}}</p>
    <p class="time">{{ formatDate(detailData.createTime) }}</p>
  </Dialog>
</template>
<script lang="ts" setup>
import { DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'
import { AdminNoticeApi, AdminNoticeVO } from '@/api/backend/adminnotice'

defineOptions({ name: 'MyNotifyMessageDetailDetail' })

const dialogVisible = ref(false) // 弹窗的是否展示
const detailLoading = ref(false) // 表单的加载中
const detailData = ref({} as AdminNoticeVO) // 详情数据

/** 打开弹窗 */
const open = async (data: AdminNoticeVO) => {
  dialogVisible.value = true
  // 设置数据
  detailLoading.value = true
  try {
    detailData.value = data
  } finally {
    detailLoading.value = false
  }
}
defineExpose({ open }) // 提供 open 方法，用于打开弹窗
</script>
<style lang="scss" scoped>
.message-detail {
  .time {
    margin: 10px 0;
    font-size: 12px;
    text-align: right;
    color: #999;
  }
  .main {
    font-size: 14px;
    line-height: 1.2;
  }
}
</style>