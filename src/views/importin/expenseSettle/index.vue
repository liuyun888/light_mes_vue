<template>
  <el-tabs v-model="activeName">
    <el-tab-pane label="车险保单" name="1">
      <carinsurance ref="carRef" :activeName="activeName"/>
    </el-tab-pane>
    <el-tab-pane label="非车险保单" name="2">
      <noncarinsurance ref="noncarRef" :activeName="activeName"/>
    </el-tab-pane>
  </el-tabs>
</template>
<script setup lang="ts">
import carinsurance from './carinsurance.vue'
import noncarinsurance from './noncarinsurance.vue'

defineOptions({ name: 'ExpenseSettle' })
const activeName = ref('1') /** 初始化 **/
</script>
<style lang="scss" scoped>
.red {
  color: red;
  line-height: 1.6;
}
.blue {
  color: #335dc9;
  cursor: pointer;
}
</style>
