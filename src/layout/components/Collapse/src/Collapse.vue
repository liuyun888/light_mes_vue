<script lang="ts" setup>
import { useAppStore } from '@/store/modules/app'
import { propTypes } from '@/utils/propTypes'
import { useDesign } from '@/hooks/web/useDesign'

defineOptions({ name: 'Collapse' })

const { getPrefixCls } = useDesign()

const prefixCls = getPrefixCls('collapse')

defineProps({
  color: propTypes.string.def('')
})

const appStore = useAppStore()

const collapse = computed(() => appStore.getCollapse)

const toggleCollapse = () => {
  const collapsed = unref(collapse)
  appStore.setCollapse(!collapsed)
}
</script>

<template>
  <div :class="prefixCls" @click="toggleCollapse">
    <icon-menu-unfold :size="18" :strokeWidth="4" :style="{color: 'var(--top-icon-color)'}" v-if="collapse" />
    <icon-menu-fold :size="18" :strokeWidth="4" :style="{color: 'var(--top-icon-color)'}" v-else />
  </div>
</template>
