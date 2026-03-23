<template>
  <ContentWrap>
    <el-alert
      title="立即执行一轮 PLC 采集"
      type="info"
      description="不传设备 ID 时，将采集全部启用设备（与 XXL-Job/定时任务逻辑一致）。"
      :closable="false"
      class="mb-4"
    />
    <el-form inline label-width="100px">
      <el-form-item label="设备ID（可选）">
        <el-input-number v-model="deviceId" :min="1" clearable class="!w-200px" placeholder="留空=全部" />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="run" :loading="loading" v-hasPermi="['mes:device:collect:run']"
          >立即采集</el-button
        >
      </el-form-item>
    </el-form>
  </ContentWrap>
</template>

<script setup lang="ts">
import { MesDeviceCollectApi } from '@/api/mes/device'

defineOptions({ name: 'MesDeviceCollectRun' })

const message = useMessage()
const loading = ref(false)
const deviceId = ref<number | undefined>()

const run = async () => {
  loading.value = true
  try {
    await MesDeviceCollectApi.runCollect(deviceId.value ?? undefined)
    message.success('采集已执行')
  } finally {
    loading.value = false
  }
}
</script>
