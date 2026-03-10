<script lang="ts" setup>
import { formatDate } from '@/utils/formatTime'
import { AdminNoticeApi } from '@/api/backend/adminnotice'
import { useUserStoreWithOut } from '@/store/modules/user'
import { throttle } from 'lodash-es'

defineOptions({ name: 'Message' })

const { push } = useRouter()
const userStore = useUserStoreWithOut()
const activeName = ref('notice')
const unreadCount = ref(0) // 未读消息数量
const list = ref<any[]>([]) // 消息列表
const queryParams = reactive({
  pageNo: 1,
  pageSize: 100,
})

// 获得消息列表
const getList = throttle(async() => {
    const data = await AdminNoticeApi.getAdminNoticePage(queryParams)
    list.value = data.list
    // 强制设置 unreadCount 为 0，避免小红点因为轮询太慢，不消除
    // unreadCount.value = 0
}, 3000)

// 获得未读消息数
const getUnreadCount = async () => {
  const params = JSON.parse(JSON.stringify(queryParams))
  params.isread = 0
  const data = await AdminNoticeApi.getAdminNoticePage(params)
  unreadCount.value = data.list.length
}

// 跳转我的站内信
const goMyList = () => {
  push({
    name: 'MyNotifyMessage'
  })
}

// ========== 初始化 =========
onMounted(() => {
  // 首次加载小红点
  getUnreadCount()
  // 轮询刷新小红点
  setInterval(
    () => {
      if (userStore.getIsSetUser) {
        getUnreadCount()
      } else {
        unreadCount.value = 0
      }
    },
    1000 * 60 * 2
  )
})
</script>
<template>
  <div class="message">
    <ElPopover :width="400" placement="bottom" trigger="hover">
      <template #reference>
        <ElBadge :is-dot="unreadCount > 0" class="item">
          <icon-notification :size="18" :strokeWidth="4" class="cursor-pointer" :style="{color: 'var(--top-icon-color)'}" @mouseover="getList" />
        </ElBadge>
      </template>
      <ElTabs v-model="activeName">
        <ElTabPane label="我的站内信" name="notice">
          <el-scrollbar class="message-list">
            <template v-for="item in list" :key="item.id">
              <div class="message-item">
                <div class="message-content">
                  <p class="message-title">
                    <span style="font-size: 18px; font-weight: bold; color: #f56c6c;" v-if="!item.isread">· </span>{{ item.title }}：{{ item.content }}
                  </p>
                  <p class="message-date">
                    {{ formatDate(item.createtime) }}
                  </p>
                </div>
              </div>
            </template>
          </el-scrollbar>
        </ElTabPane>
      </ElTabs>
      <!-- 更多 -->
      <div style="margin-top: 10px; text-align: right">
        <XButton preIcon="ep:view" title="查看全部" type="primary" @click="goMyList" />
      </div>
    </ElPopover>
  </div>
</template>
<style lang="scss" scoped>
.message-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 260px;
  line-height: 45px;
}

.message-list {
  display: flex;
  height: 400px;
  flex-direction: column;

  .message-item {
    display: flex;
    align-items: center;
    padding: 20px 0;
    border-bottom: 1px solid var(--el-border-color-light);

    &:last-child {
      border: none;
    }

    .message-content {
      display: flex;
      flex-direction: column;

      .message-title {
        margin-bottom: 5px;
      }

      .message-date {
        font-size: 12px;
        text-align: right;
        color: var(--el-text-color-secondary);
      }
    }
  }
}
</style>
