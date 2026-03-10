<script lang="ts" setup>
import { nextTick, provide } from 'vue'
import { isDark } from '@/utils/is'
import { useAppStore } from '@/store/modules/app'
import { useDesign } from '@/hooks/web/useDesign'
import { CACHE_KEY, useCache } from '@/hooks/web/useCache'
import routerSearch from '@/components/RouterSearch/index.vue'

defineOptions({ name: 'APP' })

const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('app')
const appStore = useAppStore()
const currentSize = computed(() => appStore.getCurrentSize)
const greyMode = computed(() => appStore.getGreyMode)
const { wsCache } = useCache()

// 根据浏览器当前主题设置系统主题色
const setDefaultTheme = () => {
  let isDarkTheme = wsCache.get(CACHE_KEY.IS_DARK)
  if (isDarkTheme === null) {
    isDarkTheme = isDark()
  }
  appStore.setIsDark(isDarkTheme)
}
setDefaultTheme()

//region 无感刷新
const routerAlive = ref(true)
// 无感刷新，防止出现页面闪烁白屏
const reload = () => {
  routerAlive.value = false
  nextTick(() => (routerAlive.value = true))
}
// 为组件后代提供刷新方法
provide('reload', reload)
//endregion

// 返回登录
import { deleteUserCache } from '@/hooks/web/useCache'
import { useTagsViewStore } from '@/store/modules/tagsView'
import { useUserStore } from '@/store/modules/user'
import { useLockStore } from '@/store/modules/lock'
import * as UserApi from '@/api/system/user'
import { ElMessageBox } from 'element-plus'
import { done } from 'nprogress'

const { t } = useI18n()
const message = useMessage() // 消息弹窗
const userStore = useUserStore()
const tagsViewStore = useTagsViewStore()
const lockStore = useLockStore()
const { replace } = useRouter()

// 登出
const goLogin = async() => {
  await userStore.loginOut().catch(() => {})
  // 登出后清理
  deleteUserCache() // 清空用户缓存
  tagsViewStore.delAllViews()
  lockStore.resetLockInfo()
  replace('/login')
}

/** 重置密码 */
const handleResetPwd = async () => {
  try {
    // 重置的二次确认
    const result = await ElMessageBox.prompt('请输入"' + userStore.user.nickname + '"的新密码',
      '修改密码', {
        showCancelButton: false,
        closeOnClickModal: false,
        closeOnPressEscape: false,
        closeOnHashChange: false,
        showClose: false,
        confirmButtonText: t('common.ok'),
        type: 'warning',
        beforeClose(action, instance, done) {
          console.log(action)
          if (instance.inputValue) {
            done()
          }
        }
      })
    // 发起重置
    const password = result.value
    await UserApi.resetUserPwd(userStore.user.id, password)
    message.success('修改成功，新密码是：' + password)
    goLogin()
  } catch {}
}

// 判断用户是否关闭了页面
onMounted(() => {
  if (!userStore.user.isReset && userStore.user.isReset !== undefined && userStore.user.isReset !== null) {
    handleResetPwd()
  }
  window.addEventListener('unload', goLogin, false)
})
onUnmounted(() => {
  window.removeEventListener("unload", goLogin, false)
})
</script>
<template>
  <ConfigGlobal :size="currentSize">
    <RouterView :class="greyMode ? `${prefixCls}-grey-mode` : ''" v-if="routerAlive" />
    <routerSearch />
  </ConfigGlobal>
</template>
<style lang="scss">
$prefix-cls: #{$namespace}-app;

.size {
  width: 100%;
  height: 100%;
}

html,
body {
  @extend .size;

  padding: 0 !important;
  margin: 0;
  overflow: hidden;

  #app {
    @extend .size;
  }
}

.#{$prefix-cls}-grey-mode {
  filter: grayscale(100%);
}
</style>
