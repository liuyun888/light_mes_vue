// 引入unocss css
import '@/plugins/unocss'

// 导入全局的svg图标
import '@/plugins/svgIcon'

// 初始化多语言
import { setupI18n } from '@/plugins/vueI18n'

// 引入状态管理
import { setupStore } from '@/store'

// 全局组件
import { setupGlobCom } from '@/components'

// 引入 element-plus
import { setupElementPlus } from '@/plugins/elementPlus'

// 引入 form-create
import { setupFormCreate } from '@/plugins/formCreate'

// 引入arco-design图标
import '@arco-design/web-vue/dist/arco.css'
import ArcoVueIcon from '@arco-design/web-vue/es/icon'

// 引入全局样式
import '@/styles/index.scss'

// 引入动画
import '@/plugins/animate.css'

// 路由
import router, { setupRouter } from '@/router'

// 指令
import { setupAuth, setupMountedFocus } from '@/directives'

import { createApp } from 'vue'

import App from './App.vue'

// 引入公用组件
import { QlAreaLink } from '@/components/QlAreaLink/index'
import { QlButton } from '@/components/QlButton/index'
import { QlTable } from '@/components/QlTable/index'
import { QlTable2 } from '@/components/QlTable2/index'
import { QlTable3 } from '@/components/QlTable3/index'
import { QlUploadAvatar } from '@/components/QlUploadAvatar/index'
import { QlUploadImg } from '@/components/QlUploadImg/index'

import './permission'

import '@/plugins/tongji' // 百度统计
import Logger from '@/utils/Logger'

import VueDOMPurifyHTML from 'vue-dompurify-html' // 解决v-html 的安全隐患

// 创建实例
const setupAll = async () => {
  const app = createApp(App)

  await setupI18n(app)

  setupStore(app)

  setupGlobCom(app)

  setupElementPlus(app)

  setupFormCreate(app)

  setupRouter(app)

  // directives 指令
  setupAuth(app)
  setupMountedFocus(app)

  await router.isReady()

  app.use(VueDOMPurifyHTML)

  app.use(ArcoVueIcon)

  app.component('ql-table', QlTable)
  app.component('ql-table2', QlTable2)
  app.component('ql-table3', QlTable3)
  app.component('ql-button', QlButton)
  app.component('ql-upload-img', QlUploadImg)
  app.component('ql-upload-avatar', QlUploadAvatar)
  app.component('ql-area-link', QlAreaLink)

  app.mount('#app')
}

setupAll()

Logger.prettyPrimary(
  `欢迎使用`,
  localStorage.getItem('appTopLevelTitle') || import.meta.env.VITE_APP_TITLE
)
