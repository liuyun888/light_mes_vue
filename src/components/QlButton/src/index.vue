<script lang="ts" setup>
import { Coin } from '@element-plus/icons-vue'
import { Reading } from '@element-plus/icons-vue'
defineOptions({ name: 'QlButton' })

const props = defineProps<{
  btnType: string // 按钮类型
  showType: string // 按钮类型
  text?: string // 显示文字
  disabled?: boolean // 是否禁用
  loading?: boolean // 是否loading
  plain?: boolean // 是否是描边按钮
  iconSize?: string // icon尺寸，默认为18
  strokeWidth?: string // icon线宽，默认为5
  isLink?: boolean // 是否是文字或图标格式，列表单列操作用
  linkText? : string // 列表单列操作图标，鼠标滑过显示文字
}>()

// 图标样式
const [iconSize, stroke1, stroke2] = [
  props.iconSize ? Number(props.iconSize) : 18,
  props.strokeWidth ? Number(props.strokeWidth) : 4,
  props.strokeWidth ? Number(props.strokeWidth) : 5
]


const emit = defineEmits(['handleClick'])
// 按钮点击事件
const handleClick = () => {
  emit('handleClick')
}
</script>

<template>
  <el-button
    :type="props.showType"
    :link="props.isLink || false"
    :plain="props.plain || false"
    @click.stop="handleClick"
    :disabled="props.disabled"
    :loading="props.loading"
    :title="props.linkText"
  >
    <!-- search搜索图标 -->
    <icon-search :size="iconSize" :stroke-width="stroke1" v-if="props.btnType === 'search'" />
    <!-- reset重置图标 -->
    <icon-refresh :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'reset'" />
    <!-- add新增图标 -->
    <icon-plus :size="iconSize" :stroke-width="stroke2" v-else-if="props.btnType === 'add'" />
    <!-- stop停用图标 -->
    <icon-lock :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'stop'" />
    <!-- start启用图标 -->
    <icon-unlock :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'start'" />
    <!-- send下发图标 -->
    <icon-share-internal
      :size="iconSize"
      :stroke-width="stroke1"
      v-else-if="props.btnType === 'send'"
    />
    <!-- toggleExpand展开图标 -->
    <icon-folder-add :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'toggleExpand'" />
    <!-- toggleFold折叠图标 -->
    <icon-folder-delete :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'toggleFold'" />
    <!-- refresh刷新图标 -->
    <icon-refresh :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'refresh'" />
    <!-- audit审核图标 -->
    <icon-file :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'audit'" />
    <!-- claim认领图标 -->
    <icon-stamp :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'claim'" />
     <!-- claimQuick快速认领图标 -->
    <icon-stamp :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'claimQuick'" />
     <!-- recalibration重新校验图标 -->
    <icon-check :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'recalibration'" />
     <!-- reconciliation对账完毕图标 -->
    <icon-mind-mapping :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'reconciliation'" />
     <!-- setPay批量设置佣金支付方式图标 -->
    <icon-archive :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'setPay'" />
     <!-- setTotal合计图标 -->
    <icon-formula :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'setTotal'" />
   <!-- import导入图标 -->
    <icon-upload :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'import'" />
    <!-- export导出图标 -->
    <icon-download :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'export'" />
    <!-- monthlimit月度限额图标 -->
    <el-icon :size="iconSize" v-else-if="props.btnType === 'monthlimit'"><Coin /></el-icon>
    <!-- more更多图标 -->
    <icon-double-right :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'more'" />
    <!-- hide隐藏图标 -->
    <icon-double-left :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'hide'" />

    <!-- linkadd新增图标-link -->
    <icon-plus-circle :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'linkadd'" />
    <!-- linkedit编辑图标-link -->
    <icon-edit :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'linkedit'" />
    <!-- linkdetail查看明细图标-link -->
    <icon-file :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'linkdetail'" />
    <!-- linklist列表图标-link -->
    <icon-list :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'linklist'" />
    <!-- linkdelete删除图标-link -->
    <icon-delete :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'linkdelete'" />
    <!-- linkmore更多图标-link -->
    <icon-double-right :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'linkmore'" />
    <!-- linkmenurole菜单权限图标-link -->
    <icon-menu :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'linkmenurole'" />
    <!-- linkdatarole数据权限图标-link -->
    <icon-layers :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'linkdatarole'" />
    <!-- linkpay支付清单选项图标-link -->
    <icon-archive :size="iconSize" :stroke-width="stroke1" v-else-if="props.btnType === 'linkpay'" />
    <!-- linkread已读图标-link -->
    <el-icon :size="iconSize" v-else-if="props.btnType === 'linkread'" ><Reading /></el-icon>

    <!-- 标题文字 -->
    <span class="ml-2" v-if="props.text">{{ props.text }}</span>
  </el-button>
</template>
<style lang="scss">
.ml-2 {
  margin-left: 2px;
}
</style>
