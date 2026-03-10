import { useAppStoreWithOut } from '@/store/modules/app'
import { isString } from '@/utils/is'
import { ref, watch } from 'vue'

const appStore = useAppStoreWithOut()

export const useTitle = (newTitle?: string) => {
  const { t } = useI18n()
  const title = ref(
    newTitle ? `${appStore.getTitle} - ${t(newTitle as string)}` : appStore.getTitle
  )

  watch(
    title,
    (n, o) => {
      if (isString(n) && n !== o && document) {
        // 获取appTitle
        const appTitleStr = localStorage.getItem('appTopLevelTitle')
        if (appTitleStr) {
          document.title = appTitleStr + n.split('青民保服')[1]
        }
      }
    },
    { immediate: true }
  )

  return title
}
