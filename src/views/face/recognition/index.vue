<template>
  <ContentWrap>
    <el-card class="box-card">
      <template #header>
        <div class="card-header">
          <span class="title">
            <Icon icon="ep:camera" class="mr-5px" />
            活体检测 + 人脸识别 (实时检测版)
          </span>
          <el-tag v-if="sessionStatus" :type="sessionStatusType">
            {{ sessionStatusText }}
          </el-tag>
        </div>
      </template>

      <!-- 摄像头状态提示 -->
      <el-alert
        v-if="!isCameraActive && !cameraError && cameraInitializing"
        title="正在启动摄像头..."
        type="info"
        :closable="false"
        class="camera-alert"
      />
      <el-alert
        v-if="cameraError && !isCameraActive"
        :title="cameraError"
        type="error"
        :closable="false"
        class="camera-alert"
      >
        <template #default>
          <p>{{ cameraError }}</p>
          <el-button size="small" type="primary" @click="retryCamera" class="mt-10px">
            重新启动摄像头
          </el-button>
        </template>
      </el-alert>

      <!-- 步骤条 -->
      <el-steps :active="currentStep" finish-status="success" align-center class="steps">
        <el-step title="开始检测" />
        <el-step title="完成动作" />
        <el-step title="人脸识别" />
        <el-step title="识别完成" />
      </el-steps>

      <!-- 摄像头区域 -->
      <div class="camera-container">
        <div class="video-wrapper">
          <video
            ref="videoRef"
            autoplay
            playsinline
            muted
            class="camera-video"
            :class="{ 'camera-active': isCameraActive }"
          ></video>
          <canvas ref="canvasRef" style="display: none"></canvas>

          <!-- 动作提示层 -->
          <div v-if="currentAction && isDetecting" class="action-overlay">
            <div class="action-tip">
              <Icon :icon="actionIcon" class="action-icon" :class="{ 'detecting': isDetecting }" />
              <p class="action-text">{{ currentAction.actionTip }}</p>
              <p class="action-hint">{{ detectionHint }}</p>

              <!-- 倒计时进度条 -->
              <div class="countdown-progress">
                <el-progress
                  :percentage="countdownPercentage"
                  :color="countdownColor"
                  :show-text="false"
                  :stroke-width="8"
                />
                <div class="countdown-text">{{ countdownSeconds }}秒</div>
              </div>

              <!-- 实时检测状态 -->
              <div class="detection-status">
                <el-tag :type="detectionStatusType" effect="dark" size="large">
                  {{ detectionStatusText }}
                </el-tag>
                <div class="confidence-display" v-if="latestConfidence > 0">
                  置信度: {{ latestConfidence }}%
                </div>
              </div>
            </div>
          </div>

          <!-- 动作完成提示 -->
          <transition name="fade">
            <div v-if="showSuccessOverlay" class="success-overlay">
              <Icon icon="ep:success-filled" class="success-icon" />
              <p class="success-text">动作验证通过!</p>
            </div>
          </transition>
        </div>

        <!-- 动作进度 -->
        <div v-if="sessionId && requiredActions.length > 0" class="action-progress">
          <div v-for="(action, index) in requiredActions" :key="index" class="action-item">
            <el-tag
              :type="action.completed ? 'success' : (currentAction?.actionType === action.actionType ? 'warning' : 'info')"
              effect="dark"
              class="action-tag"
            >
              <Icon
                :icon="action.completed ? 'ep:select' : (currentAction?.actionType === action.actionType ? 'ep:video-camera' : 'ep:clock')"
                class="tag-icon"
                :class="{ 'rotating': currentAction?.actionType === action.actionType && isDetecting }"
              />
              {{ action.actionName }}
              <span v-if="currentAction?.actionType === action.actionType" class="action-detecting">
                检测中...
              </span>
            </el-tag>
          </div>
        </div>
      </div>

      <!-- 操作按钮 -->
      <div class="action-buttons">
        <el-button
          v-if="!sessionId"
          type="primary"
          size="large"
          :loading="loading"
          @click="handleStartDetection"
          :disabled="!isCameraActive"
        >
          <Icon icon="ep:video-camera" class="mr-5px" />
          开始活体检测
        </el-button>

        <el-button
          v-if="allActionsCompleted && !recognitionCompleted"
          type="primary"
          size="large"
          :loading="loading"
          @click="handleCompleteFaceRecognition"
        >
          <Icon icon="ep:check" class="mr-5px" />
          完成识别
        </el-button>

        <el-button
          v-if="sessionId && !recognitionCompleted && !isDetecting"
          size="large"
          @click="handleCancelSession"
        >
          <Icon icon="ep:close" class="mr-5px" />
          取消
        </el-button>

        <el-button v-if="recognitionCompleted" type="primary" size="large" @click="handleReset">
          <Icon icon="ep:refresh-right" class="mr-5px" />
          重新开始
        </el-button>
      </div>

      <!-- 识别结果 -->
      <div v-if="recognitionResult && recognitionResult.success !== undefined" class="recognition-result">
        <el-result
          :icon="recognitionResult?.success ? 'success' : 'error'"
          :title="recognitionResult?.success ? '识别成功' : '识别失败'"
          :sub-title="resultSubTitle"
        >
          <template #extra>
            <div class="result-details">
              <el-descriptions :column="2" border>
                <el-descriptions-item label="用户ID">
                  {{ recognitionResult?.userId || '-' }}
                </el-descriptions-item>
                <el-descriptions-item label="用户类型">
                  <DictTag :type="DICT_TYPE.USER_TYPE" :value="recognitionResult?.userType" />
                </el-descriptions-item>
                <el-descriptions-item label="相似度">
                  <el-progress
                    :percentage="recognitionResult?.similarityScore || 0"
                    :color="getScoreColor(recognitionResult?.similarityScore)"
                  />
                </el-descriptions-item>
                <el-descriptions-item label="人脸质量">
                  <el-progress
                    :percentage="recognitionResult?.qualityScore || 0"
                    :color="getScoreColor(recognitionResult?.qualityScore)"
                  />
                </el-descriptions-item>
                <el-descriptions-item label="活体检测">
                  <el-tag :type="recognitionResult?.livenessPass ? 'success' : 'danger'">
                    {{ recognitionResult?.livenessPass ? '通过' : '未通过' }}
                  </el-tag>
                </el-descriptions-item>
                <el-descriptions-item label="识别耗时">
                  {{ recognitionResult?.totalTimeMs || 0 }} ms
                </el-descriptions-item>
                <el-descriptions-item label="识别时间" :span="2">
                  {{ formatDate(recognitionResult?.recognitionTime, 'YYYY-MM-DD HH:mm:ss') }}
                </el-descriptions-item>
              </el-descriptions>
            </div>
          </template>
        </el-result>
      </div>
    </el-card>
  </ContentWrap>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onBeforeUnmount } from 'vue'
import { ElMessage } from 'element-plus'
import { LivenessFaceApi } from '@/api/face/recognition/liveness'
import type {
  LivenessSessionResponse,
  ActionInfo,
  RealtimeDetectionResponse,
  FaceRecognitionResponse
} from '@/api/face/recognition/liveness'
import { DICT_TYPE } from '@/utils/dict'
import { formatDate } from '@/utils/formatTime'

defineOptions({ name: 'LivenessFaceRecognition' })

// ==================== 工具函数 ====================
/**
 * 安全获取错误消息
 */
const getErrorMessage = (error: any, defaultMsg: string = '操作失败'): string => {
  if (!error) return defaultMsg

  if (typeof error === 'string') return error
  if (error.msg) return error.msg
  if (error.message) return error.message
  if (error.data?.msg) return error.data.msg
  if (error.data?.message) return error.data.message

  return defaultMsg
}

/**
 * 安全解包响应数据 - LivenessSessionResponse
 */
const unwrapSessionResponse = (response: any): LivenessSessionResponse | null => {
  if (!response) {
    console.warn('⚠️ 响应为空')
    return null
  }

  // axios拦截器已解包
  if (response.sessionId) {
    return response as LivenessSessionResponse
  }

  // CommonResult格式
  if (response.code === 0 && response.data) {
    return response.data as LivenessSessionResponse
  }

  // 只有data字段
  if (response.data) {
    return response.data as LivenessSessionResponse
  }

  console.warn('⚠️ 无法解析会话响应:', response)
  return null
}

/**
 * 安全解包响应数据 - RealtimeDetectionResponse
 */
const unwrapDetectionResponse = (response: any): RealtimeDetectionResponse | null => {
  if (!response) return null

  if (response.passed !== undefined) {
    return response as RealtimeDetectionResponse
  }

  if (response.code === 0 && response.data) {
    return response.data as RealtimeDetectionResponse
  }

  if (response.data) {
    return response.data as RealtimeDetectionResponse
  }

  return null
}

/**
 * 安全解包响应数据 - FaceRecognitionResponse
 */
const unwrapRecognitionResponse = (response: any): FaceRecognitionResponse | null => {
  if (!response) return null

  if (response.success !== undefined) {
    return response as FaceRecognitionResponse
  }

  if (response.code === 0 && response.data) {
    return response.data as FaceRecognitionResponse
  }

  if (response.data) {
    return response.data as FaceRecognitionResponse
  }

  return null
}

// ==================== 响应式数据 ====================
const videoRef = ref<HTMLVideoElement>()
const canvasRef = ref<HTMLCanvasElement>()
const mediaStream = ref<MediaStream | null>(null)
const isCameraActive = ref(false)
const cameraError = ref('')
const cameraInitializing = ref(false)

const sessionId = ref('')
const sessionStatus = ref<number | null>(null)
const requiredActions = ref<ActionInfo[]>([])
const completedCount = ref(0)
const totalCount = ref(0)
const currentAction = ref<ActionInfo | null>(null)
const allActionsCompleted = ref(false)
const recognitionCompleted = ref(false)
const recognitionResult = ref<FaceRecognitionResponse | null>(null)

const loading = ref(false)

// 实时检测相关状态
const isDetecting = ref(false)
const countdownSeconds = ref(0)
const detectionTimerId = ref<number | null>(null)
const countdownTimerId = ref<number | null>(null)
const lastDetectionTime = ref(0)
const detectionInterval = 500
const actionTimeout = 10
const showSuccessOverlay = ref(false)
const detectionStatusText = ref('准备中...')
const detectionStatusType = ref<'success' | 'warning' | 'info' | 'danger'>('info')
const latestConfidence = ref(0)

const currentStep = ref(0)

// ==================== 计算属性 ====================
const sessionStatusType = computed(() => {
  const statusMap: Record<number, string> = {
    1: 'warning',
    2: 'success',
    3: 'info',
    4: 'danger'
  }
  return sessionStatus.value ? statusMap[sessionStatus.value] || 'info' : 'info'
})

const sessionStatusText = computed(() => {
  const statusMap: Record<number, string> = {
    1: '进行中',
    2: '已完成',
    3: '已过期',
    4: '已失败'
  }
  return sessionStatus.value ? statusMap[sessionStatus.value] || '未知' : '未知'
})

const actionIcon = computed(() => {
  if (!currentAction.value) return 'ep:video-camera'
  const iconMap: Record<number, string> = {
    1: 'ep:arrow-left',
    2: 'ep:arrow-right',
    3: 'ep:arrow-down',
    4: 'ep:view'
  }
  return iconMap[currentAction.value.actionType] || 'ep:video-camera'
})

const detectionHint = computed(() => {
  if (!isDetecting.value) return '准备开始检测'
  if (detectionStatusType.value === 'success') return '检测到动作,继续保持!'
  return '请按照提示完成动作'
})

const countdownPercentage = computed(() => {
  if (actionTimeout === 0) return 0
  return ((actionTimeout - countdownSeconds.value) / actionTimeout) * 100
})

const countdownColor = computed(() => {
  const percentage = countdownPercentage.value
  if (percentage < 30) return '#67c23a'
  if (percentage < 60) return '#e6a23c'
  return '#f56c6c'
})

const resultSubTitle = computed(() => {
  if (!recognitionResult.value) return ''
  if (recognitionResult.value.success) {
    return `识别成功,相似度${recognitionResult.value.similarityScore}%`
  }
  return recognitionResult.value.failReason || '识别失败,请重试'
})

// ==================== 摄像头管理 ====================
const initCamera = async () => {
  console.log('🎥 初始化摄像头')
  cameraInitializing.value = true
  cameraError.value = ''

  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: {
        width: { ideal: 1280 },
        height: { ideal: 720 },
        facingMode: 'user'
      },
      audio: false
    })

    if (videoRef.value) {
      videoRef.value.srcObject = stream
      mediaStream.value = stream

      await new Promise<void>((resolve, reject) => {
        if (!videoRef.value) return reject(new Error('Video元素不存在'))

        videoRef.value.onloadedmetadata = () => {
          videoRef.value
            ?.play()
            .then(() => {
              isCameraActive.value = true
              console.log('✅ 摄像头启动成功')
              resolve()
            })
            .catch(reject)
        }

        setTimeout(() => reject(new Error('视频加载超时')), 5000)
      })
    }
  } catch (error: any) {
    console.error('❌ 摄像头初始化失败:', error)
    const errorMsg =
      error?.name === 'NotAllowedError'
        ? '摄像头权限被拒绝,请允许访问摄像头'
        : error?.name === 'NotFoundError'
          ? '未检测到摄像头设备'
          : `摄像头启动失败:${error?.message || '未知错误'}`
    cameraError.value = errorMsg
    ElMessage.error(errorMsg)
  } finally {
    cameraInitializing.value = false
  }
}

const retryCamera = () => {
  stopCamera()
  initCamera()
}

const stopCamera = () => {
  console.log('⏹️ 停止摄像头')
  if (mediaStream.value) {
    mediaStream.value.getTracks().forEach((track) => track.stop())
    mediaStream.value = null
  }
  if (videoRef.value) {
    videoRef.value.srcObject = null
  }
  isCameraActive.value = false
  stopDetection()
}

// ==================== 核心:实时检测逻辑 ====================

/**
 * 开始活体检测
 */
const handleStartDetection = async () => {
  console.log('🎬🎬🎬 [新版代码] 开始活体检测')
  loading.value = true

  try {
    const response = await LivenessFaceApi.startLiveness({
      recognitionType: 1,
      userType: 1,
      deviceInfo: navigator.userAgent
    })

    console.log('📦📦📦 [新版代码] 原始响应:', response)
    console.log('📦📦📦 [新版代码] 响应类型:', typeof response)
    console.log('📦📦📦 [新版代码] 是否有sessionId:', !!response?.sessionId)
    console.log('📦📦📦 [新版代码] 是否有data:', !!response?.data)
    console.log('📦📦📦 [新版代码] 是否有code:', !!response?.code)

    const res = unwrapSessionResponse(response)

    console.log('✅✅✅ [新版代码] 解包结果:', res)
    console.log('✅✅✅ [新版代码] 解包是否为null:', res === null)

    if (!res) {
      console.error('❌❌❌ [新版代码] 解包失败,响应结构:', JSON.stringify(response, null, 2))
      throw new Error('服务器返回数据为空或格式错误')
    }

    console.log('✅✅✅ [新版代码] 解包后数据:', res)

    // 🔧 安全赋值,过滤掉可能的undefined元素
    sessionId.value = res.sessionId || ''
    sessionStatus.value = res.sessionStatus || 1

    // 🔧 过滤掉数组中的null/undefined元素
    const validActions = Array.isArray(res.requiredActions)
      ? res.requiredActions.filter(action => action != null)
      : []

    requiredActions.value = validActions
    completedCount.value = res.completedCount || 0
    totalCount.value = res.totalCount || 0

    console.log('📋 有效动作列表:', validActions)

    // 🔧 获取第一个未完成的动作(多重保障)
    let firstAction = null
    if (res.currentAction && typeof res.currentAction === 'object') {
      firstAction = res.currentAction
    } else if (validActions.length > 0) {
      const firstIncomplete = validActions.find(a => a && typeof a === 'object' && !a.completed)
      firstAction = firstIncomplete || validActions[0]
    }

    currentAction.value = firstAction
    currentStep.value = 1

    console.log('📋 当前动作:', currentAction.value)

    if (!currentAction.value) {
      console.error('❌ 未能获取到有效的动作信息')
      ElMessage.warning('未获取到动作信息,请重试')
      handleReset()
      return
    }

    if (!sessionId.value) {
      console.error('❌ 未能获取到会话ID')
      ElMessage.warning('未获取到会话ID,请重试')
      handleReset()
      return
    }

    console.log('✅ 会话初始化成功,准备开始检测')
    ElMessage.success('活体检测已开始')

    // 🔧 延迟启动检测,确保所有状态更新完成,并添加错误保护
    setTimeout(() => {
      try {
        if (currentAction.value) {
          console.log('🎬 延迟启动动作检测')
          startActionDetection()
        } else {
          console.error('❌ setTimeout中currentAction为空')
          ElMessage.error('动作信息丢失,请重试')
          handleReset()
        }
      } catch (err: any) {
        console.error('❌ setTimeout中启动检测异常:', err)
        ElMessage.error('启动检测失败:' + getErrorMessage(err, '未知错误'))
        handleReset()
      }
    }, 500)

  } catch (error: any) {
    console.error('❌ 开始活体检测异常:', error)
    ElMessage.error(getErrorMessage(error, '开始活体检测失败,请重试'))
    handleReset()
  } finally {
    loading.value = false
  }
}

/**
 * 开始动作检测
 */
const startActionDetection = () => {
  try {
    console.log('🎬 开始动作检测:', currentAction.value)

    if (!currentAction.value) {
      console.warn('⚠️ 没有当前动作,跳过检测')
      return
    }

    // 检查必需属性
    if (!currentAction.value.actionType || !currentAction.value.actionName) {
      console.error('❌ 动作对象缺少必需属性:', currentAction.value)
      ElMessage.error('动作信息不完整,请重试')
      handleReset()
      return
    }

    isDetecting.value = true
    countdownSeconds.value = actionTimeout
    detectionStatusText.value = '检测中...'
    detectionStatusType.value = 'info'
    showSuccessOverlay.value = false
    latestConfidence.value = 0

    startCountdown()
    startDetectionLoop()

    ElMessage.info(`请在${actionTimeout}秒内完成:${currentAction.value.actionName}`)
  } catch (error: any) {
    console.error('❌ 启动动作检测异常:', error)
    ElMessage.error(getErrorMessage(error, '启动动作检测失败'))
    handleReset()
  }
}

/**
 * 启动倒计时
 */
const startCountdown = () => {
  if (countdownTimerId.value) {
    clearInterval(countdownTimerId.value)
  }

  countdownTimerId.value = window.setInterval(() => {
    countdownSeconds.value--

    if (countdownSeconds.value <= 0) {
      handleActionTimeout()
    }
  }, 1000)
}

/**
 * 启动检测循环
 */
const startDetectionLoop = () => {
  if (detectionTimerId.value) {
    clearInterval(detectionTimerId.value)
  }

  performRealtimeDetection()

  detectionTimerId.value = window.setInterval(() => {
    if (isDetecting.value) {
      performRealtimeDetection()
    }
  }, detectionInterval)
}

/**
 * 执行实时检测
 */
const performRealtimeDetection = async () => {
  const now = Date.now()
  if (now - lastDetectionTime.value < detectionInterval - 50) {
    return
  }
  lastDetectionTime.value = now

  try {
    const canvas = canvasRef.value
    const video = videoRef.value
    if (!canvas || !video) return

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    ctx.drawImage(video, 0, 0)

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.8)
    )

    if (!blob) return

    const formData = new FormData()
    formData.append('sessionId', sessionId.value)
    formData.append('actionType', String(currentAction.value?.actionType || 0))
    formData.append('frameImage', blob, 'frame.jpg')

    const response = await LivenessFaceApi.realtimeDetect(formData)
    const res = unwrapDetectionResponse(response)

    if (!res) {
      console.warn('⚠️ 实时检测响应为空')
      return
    }

    // 🔧 安全访问confidenceScore
    latestConfidence.value = Math.round(res.confidenceScore || 0)

    if (res.passed === true) {
      handleActionSuccess(res)
    } else {
      updateDetectionStatus(res)
    }

  } catch (error: any) {
    console.error('❌ 实时检测异常:', error)
    // 不中断检测循环,继续下一次
  }
}

/**
 * 处理动作成功
 */
const handleActionSuccess = async (result: RealtimeDetectionResponse) => {
  try {
    console.log('✅ 动作验证通过:', result)

    stopDetection()

    detectionStatusText.value = '验证通过!'
    detectionStatusType.value = 'success'
    showSuccessOverlay.value = true

    ElMessage.success(`${result.actionName || '动作'} 验证通过!`)

    const actionIndex = requiredActions.value.findIndex(
      (a) => a && a.actionType === result.actionType
    )
    if (actionIndex !== -1) {
      requiredActions.value[actionIndex].completed = true
      completedCount.value++
    }

    await new Promise(resolve => setTimeout(resolve, 1000))
    showSuccessOverlay.value = false

    if (result.allActionsCompleted) {
      allActionsCompleted.value = true
      currentAction.value = null
      currentStep.value = 2
      ElMessage.success('所有动作已完成,请点击"完成识别"按钮')
    } else {
      currentAction.value = result.nextAction || null
      if (currentAction.value) {
        ElMessage.info(`准备检测下一个动作:${currentAction.value.actionName}`)
        await new Promise(resolve => setTimeout(resolve, 1000))

        // 🔧 启动下一个动作检测,带错误保护
        try {
          startActionDetection()
        } catch (err: any) {
          console.error('❌ 启动下一个动作检测失败:', err)
          ElMessage.error('无法启动下一个动作,请重试')
          handleReset()
        }
      }
    }
  } catch (error: any) {
    console.error('❌ 处理动作成功时异常:', error)
    ElMessage.error(getErrorMessage(error, '处理动作结果失败'))
    stopDetection()
  }
}

/**
 * 更新检测状态
 */
const updateDetectionStatus = (result: RealtimeDetectionResponse) => {
  const confidence = result.confidenceScore || 0

  if (confidence > 60) {
    detectionStatusText.value = '检测到动作,继续保持!'
    detectionStatusType.value = 'success'
  } else if (confidence > 30) {
    detectionStatusText.value = '动作幅度不够,请加大!'
    detectionStatusType.value = 'warning'
  } else {
    detectionStatusText.value = '未检测到动作,请按提示操作'
    detectionStatusType.value = 'info'
  }
}

/**
 * 处理动作超时
 */
const handleActionTimeout = () => {
  try {
    console.log('⏰ 动作检测超时')

    stopDetection()

    detectionStatusText.value = '超时未通过'
    detectionStatusType.value = 'danger'

    ElMessage.warning(`${currentAction.value?.actionName || '动作'} 检测超时`)

    setTimeout(() => {
      try {
        if (currentAction.value && !allActionsCompleted.value) {
          console.log('🔄 超时后重新开始检测')
          startActionDetection()
        }
      } catch (err: any) {
        console.error('❌ 超时重试启动检测失败:', err)
        ElMessage.error('重试失败,请刷新页面')
        handleReset()
      }
    }, 3000)
  } catch (error: any) {
    console.error('❌ 处理超时异常:', error)
    handleReset()
  }
}

/**
 * 停止检测
 */
const stopDetection = () => {
  isDetecting.value = false

  if (detectionTimerId.value) {
    clearInterval(detectionTimerId.value)
    detectionTimerId.value = null
  }

  if (countdownTimerId.value) {
    clearInterval(countdownTimerId.value)
    countdownTimerId.value = null
  }
}

/**
 * 完成人脸识别
 */
const handleCompleteFaceRecognition = async () => {
  console.log('🎯 完成人脸识别')
  loading.value = true

  try {
    const canvas = canvasRef.value
    const video = videoRef.value
    if (!canvas || !video) {
      ElMessage.error('摄像头未就绪')
      return
    }

    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const ctx = canvas.getContext('2d')
    if (!ctx) {
      ElMessage.error('Canvas初始化失败')
      return
    }

    ctx.drawImage(video, 0, 0)

    const blob = await new Promise<Blob | null>((resolve) =>
      canvas.toBlob(resolve, 'image/jpeg', 0.9)
    )
    if (!blob) {
      ElMessage.error('图片生成失败')
      return
    }

    const formData = new FormData()
    formData.append('sessionId', sessionId.value)
    formData.append('faceImage', blob, 'final.jpg')

    const response = await LivenessFaceApi.completeLiveness(formData)
    const res = unwrapRecognitionResponse(response)

    console.log('✅ 人脸识别完成:', res)

    if (!res) {
      throw new Error('识别结果为空')
    }

    recognitionResult.value = res
    recognitionCompleted.value = true
    currentStep.value = 3

    if (res.success) {
      ElMessage.success('人脸识别成功!')
    } else {
      ElMessage.error(res.failReason || '人脸识别失败')
    }
  } catch (error: any) {
    console.error('❌ 完成识别异常:', error)
    ElMessage.error(getErrorMessage(error, '识别失败,请重试'))
  } finally {
    loading.value = false
  }
}

/**
 * 取消会话
 */
const handleCancelSession = async () => {
  console.log('🚫 取消会话')

  stopDetection()

  try {
    if (sessionId.value) {
      await LivenessFaceApi.cancelLiveness(sessionId.value)
    }
    handleReset()
    ElMessage.info('已取消检测')
  } catch (error: any) {
    console.error('取消会话失败:', error)
    handleReset()
  }
}

/**
 * 重置
 */
const handleReset = () => {
  stopDetection()

  sessionId.value = ''
  sessionStatus.value = null
  requiredActions.value = []
  completedCount.value = 0
  totalCount.value = 0
  currentAction.value = null
  allActionsCompleted.value = false
  recognitionCompleted.value = false
  recognitionResult.value = null
  currentStep.value = 0
  detectionStatusText.value = '准备中...'
  detectionStatusType.value = 'info'
  showSuccessOverlay.value = false
  latestConfidence.value = 0

  console.log('🔄 已重置')
}

/**
 * 获取分数颜色
 */
const getScoreColor = (score: number | undefined) => {
  if (!score) return '#909399'
  if (score >= 80) return '#67c23a'
  if (score >= 60) return '#e6a23c'
  return '#f56c6c'
}

// ==================== 生命周期 ====================
onMounted(() => {
  initCamera()
})

onBeforeUnmount(() => {
  stopCamera()
  stopDetection()
})
</script>

<style scoped lang="scss">
.box-card {
  max-width: 1200px;
  margin: 0 auto;
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;

  .title {
    font-size: 18px;
    font-weight: bold;
  }
}

.camera-alert {
  margin-bottom: 20px;
}

.steps {
  margin-bottom: 30px;
}

.camera-container {
  margin-bottom: 30px;
}

.video-wrapper {
  position: relative;
  width: 100%;
  max-width: 640px;
  margin: 0 auto;
  border-radius: 12px;
  overflow: hidden;
  background: #000;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.camera-video {
  width: 100%;
  height: auto;
  display: block;
  opacity: 0.5;
  transition: opacity 0.3s;

  &.camera-active {
    opacity: 1;
  }
}

.action-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  backdrop-filter: blur(5px);
}

.action-tip {
  text-align: center;
  color: #fff;
  padding: 30px;
  width: 100%;
}

.action-icon {
  font-size: 80px;
  margin-bottom: 20px;
  animation: pulse 1.5s ease-in-out infinite;

  &.detecting {
    animation: pulse 1s ease-in-out infinite, rotate 3s linear infinite;
  }
}

@keyframes pulse {
  0%, 100% { transform: scale(1); opacity: 1; }
  50% { transform: scale(1.1); opacity: 0.8; }
}

@keyframes rotate {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}

.action-text {
  font-size: 28px;
  font-weight: bold;
  margin-bottom: 10px;
}

.action-hint {
  font-size: 16px;
  opacity: 0.9;
  margin-bottom: 20px;
}

.countdown-progress {
  max-width: 300px;
  margin: 20px auto;
  position: relative;
}

.countdown-text {
  text-align: center;
  font-size: 24px;
  font-weight: bold;
  margin-top: 10px;
}

.detection-status {
  margin-top: 15px;
}

.confidence-display {
  margin-top: 10px;
  font-size: 14px;
  opacity: 0.9;
}

.success-overlay {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(103, 194, 58, 0.9);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  animation: fadeIn 0.3s ease-in;
}

.success-icon {
  font-size: 100px;
  color: #fff;
  animation: scaleIn 0.5s ease-out;
}

.success-text {
  font-size: 32px;
  font-weight: bold;
  color: #fff;
  margin-top: 20px;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleIn {
  from { transform: scale(0); }
  to { transform: scale(1); }
}

.fade-enter-active, .fade-leave-active {
  transition: opacity 0.3s;
}

.fade-enter-from, .fade-leave-to {
  opacity: 0;
}

.action-progress {
  display: flex;
  justify-content: center;
  gap: 15px;
  flex-wrap: wrap;
  margin-top: 20px;
}

.action-item {
  flex-shrink: 0;
}

.action-tag {
  font-size: 16px;
  padding: 10px 20px;
}

.tag-icon {
  margin-right: 5px;

  &.rotating {
    animation: rotate 2s linear infinite;
  }
}

.action-detecting {
  margin-left: 5px;
  font-size: 12px;
  opacity: 0.9;
}

.action-buttons {
  display: flex;
  justify-content: center;
  gap: 15px;
  margin-bottom: 30px;
}

.recognition-result {
  margin-top: 30px;
}

.result-details {
  max-width: 600px;
  margin: 20px auto;
}
</style>
