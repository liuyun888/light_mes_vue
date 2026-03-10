<script lang="ts" setup>
import areas from '../area'
import { watch } from 'vue'
defineOptions({ name: 'QlAreaLink' })

const props = defineProps<{
  formData?: any
}>()

const num = ref(1) // 判断是否为第一次点击
const orgProvince = ref('') // 省
const orgCity = ref('') // 市
const orgArea = ref('') // 区
const citys: any = ref([])
const regions: any = ref([])

watch(
  () => props.formData,
  (newVal:any) => {
    orgProvince.value = newVal.orgProvince || ''
    orgCity.value = newVal.orgCity || ''
    orgArea.value = newVal.orgArea || ''
    if(num.value === 1) {
      changeProvince('init')
      changeCity('init')
      num.value = 2
    }
  },
  { deep: true }
)

// 切换省
const changeProvince = (val) => {
  const flag = !(val && val === 'init')
  if (orgProvince.value) {
    for (let i = 0; i < areas.length; i++) {
      const item = areas[i]
      if (item.value === orgProvince.value) {
        citys.value = item.children
        regions.value.splice(0, regions.value.length)
        if (flag) {
          orgCity.value = ''
          orgArea.value = ''
        }
      }
    }
  } else {
    citys.value.splice(0, citys.value.length)
    regions.value.splice(0, regions.value.length)
    if (flag) {
      orgCity.value = ''
      orgArea.value = ''
    }
  }
  changeArea()
}
// 切换市
const changeCity = (val) => {
  const flag = !val || val !== 'init'
  if (orgCity.value) {
    for (let i = 0; i < citys.value.length; i++) {
      const item = citys.value[i]
      if (item.value === orgCity.value) {
        regions.value = item.children
        if (flag) {
          orgArea.value = ''
        }
      }
    }
  } else {
    regions.value.splice(0, regions.value.length)
    if (flag) {
      orgArea.value = ''
    }
  }
  changeArea()
}

const emit = defineEmits(['changeArea'])
// 按钮点击事件
const changeArea = () => {
  emit('changeArea', orgProvince.value, orgCity.value, orgArea.value )
}
</script>

<template>
  <div style="display: flex; justify-content: space-between; width: 100%;">
    <el-select v-model="orgProvince" clearable filterable placeholder="请选择省" @change="changeProvince" class="!w-240px">
      <el-option v-for="item of areas" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
    <el-select v-model="orgCity" clearable filterable placeholder="请选择市" @change="changeCity" class="!w-240px">
      <el-option v-for="item of citys" :key="item.value" :label="item.label" :value="item.value" />
    </el-select>
    <el-select v-model="orgArea" clearable filterable placeholder="请选择区" @change="changeArea" class="!w-240px">
      <el-option
        v-for="item of regions"
        :key="item.value"
        :label="item.label"
        :value="item.value"
      />
    </el-select>
  </div>
</template>
<style lang="scss"></style>
