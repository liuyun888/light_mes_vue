<template>
  <div
    :class="prefixCls"
    class="relative h-[100%] lt-md:px-10px lt-sm:px-10px lt-xl:px-10px lt-xl:px-10px"
  >
    <div class="relative mx-auto h-full flex">
      <div
        :class="`${prefixCls}__left bg-gray-500 bg-opacity-20 relative p-30px lt-xl:hidden overflow-x-hidden overflow-y-auto login-left`"
      >
        <!-- 左上角的 logo + 系统标题 -->
        <div class="relative flex items-center text-white ml-5 mt-5">
          <img
            alt=""
            class="mr-10px w-46px"
            src="@/assets/imgs/logo.png"
            v-show="appTitle == '青民保服'"
          />
          <span class="text-24px font-ddjb">{{
            appTitle || underlineToHump(appStore.getTitle)
          }}</span>
        </div>
        <!-- 左边的背景图 + 欢迎语 -->
        <div class="login-left-ctn">
          <TransitionGroup
            appear
            enter-active-class="animate__animated animate__bounceInLeft"
            tag="div"
          >
            <!-- <img key="1" alt="" class="w-350px" src="@/assets/svgs/login-box-bg.svg" /> -->
            <div key="2" class="text-3xl text-white">{{ t('login.welcome') }}</div>
            <!-- <div key="3" class="mt-2 text-14px font-normal text-white">
              {{ t('login.message') }}
            </div> -->
            <!-- <img class="login-bot" src="@/assets/imgs/login-bg.jpg" alt="login-bg"/> -->
          </TransitionGroup>
        </div>
      </div>
      <div
        class="relative p-30px dark:bg-[var(--login-bg-color)] lt-sm:p-10px overflow-x-hidden overflow-y-auto login-right"
      >
        <!-- 右上角的主题、语言选择 -->
        <div
          class="flex items-center justify-between at-2xl:justify-end at-xl:justify-end"
          style="color: var(--el-text-color-primary)"
        >
          <div class="flex items-center at-2xl:hidden at-xl:hidden">
            <img
              alt=""
              class="mr-10px w-46px"
              src="@/assets/imgs/logo.png"
              v-show="appTitle == '青民保服'"
            />
            <span class="text-24px font-ddjb">{{
              appTitle || underlineToHump(appStore.getTitle)
            }}</span>
          </div>
          <!-- <div class="flex items-center justify-end space-x-10px h-48px">
            <ThemeSwitch />
          </div> -->
        </div>
        <!-- 右边的登录界面 -->
        <Transition appear enter-active-class="animate__animated animate__bounceInRight">
          <div
            class="m-auto h-[calc(100%-60px)] w-[100%] flex items-center at-2xl:max-w-500px at-lg:max-w-500px at-md:max-w-500px at-xl:max-w-500px"
          >
            <!-- 账号登录 -->
            <LoginForm class="m-auto h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" />
            <!-- 手机登录 -->
            <!-- <MobileForm class="m-auto h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" /> -->
            <!-- 二维码登录 -->
            <!-- <QrCodeForm class="m-auto h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" /> -->
            <!-- 注册 -->
            <!-- <RegisterForm class="m-auto h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" /> -->
            <!-- 三方登录 -->
            <!-- <SSOLoginVue class="m-auto h-auto p-20px lt-xl:(rounded-3xl light:bg-white)" /> -->
          </div>
        </Transition>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import { underlineToHump } from '@/utils'

import { useDesign } from '@/hooks/web/useDesign'
import { useAppStore } from '@/store/modules/app'
import { ThemeSwitch } from '@/layout/components/ThemeSwitch'
import { LocaleDropdown } from '@/layout/components/LocaleDropdown'
import { LoginForm } from './components'
import * as LoginApi from '@/api/login'
import * as authUtil from '@/utils/auth'
// import { LoginForm, MobileForm, QrCodeForm, RegisterForm, SSOLoginVue } from './components'

defineOptions({ name: 'Login' })

const { t } = useI18n()
const appStore = useAppStore()
const { getPrefixCls } = useDesign()
const prefixCls = getPrefixCls('login')

// 登录缓存当前租户名
const appTitle = ref('')
onMounted(async () => {
  const hostName = window.location.origin
  if (hostName) {
    const res1 = await LoginApi.getTenantIdByName(
      import.meta.env.VITE_APP_DEFAULT_LOGIN_TENANT || ''
    )
    authUtil.setTenantId(res1)
    const res2 = await LoginApi.getDeptNameByUrl(hostName)
    appTitle.value = res2.deptName || '青民保服'
    localStorage.setItem('appTopLevelTitle', appTitle.value)
    if (hostName != res2.url) {
      window.location.replace(res2.url)
    }
  }
})
</script>

<style lang="scss" scoped>
$prefix-cls: #{$namespace}-login;

.#{$prefix-cls} {
  overflow: auto;

  &__left {
    background: url('@/assets/imgs/login-bg.jpg') no-repeat 0 0;
    background-size: 100% 100%;
  }
}
.login-bot {
  position: absolute;
  z-index: -1;
  left: 0;
  bottom: 0;
  width: 100%;
}
.login-left {
  width: 40%;
}
.login-left-ctn {
  margin: 190px 0 0 30%;
}
.login-right {
  width: 60%;
}
</style>

<style lang="scss">
.dark .login-form {
  .el-divider__text {
    background-color: var(--login-bg-color);
  }

  .el-card {
    background-color: var(--login-bg-color);
  }
}
</style>
