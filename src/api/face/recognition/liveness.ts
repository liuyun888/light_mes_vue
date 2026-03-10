import request from '@/config/axios'

// ==================== 类型定义 ====================

/**
 * 活体检测会话 VO
 */
export interface LivenessSessionVO {
  id?: number
  sessionId: string
  userId?: number
  userType?: number
  recognitionType: number
  sessionStatus: number
  requiredActions: string
  completedActions: string
  expireTime: Date
  deviceInfo?: string
  ipAddress?: string
}

/**
 * 人脸信息 VO
 */
export interface FaceInfoVO {
  id?: number
  userId: number
  userType: number
  faceType: number
  faceImageUrl?: string
  faceEncoding?: string
  faceQualityScore?: number
  faceLandmarks?: string
  isPrimary?: number
  status?: number
  registerTime?: Date
}

/**
 * 人脸识别记录 VO
 */
export interface FaceRecognitionLogVO {
  id?: number
  sessionId: string
  faceInfoId?: number
  userId?: number
  userType?: number
  recognitionType: number
  hasLivenessCheck: number
  livenessPass?: number
  inputImageUrl?: string
  matchScore?: number
  recognitionResult: number
  failReason?: string
  recognitionTime?: number
  deviceInfo?: string
  ipAddress?: string
  location?: string
}

/**
 * 开始活体检测请求参数
 */
export interface LivenessStartRequest {
  recognitionType: number
  userType?: number
  deviceInfo?: string
  ipAddress?: string
}

/**
 * 活体检测会话响应
 */
export interface LivenessSessionResponse {
  sessionId: string
  sessionStatus: number
  requiredActions: ActionInfo[]
  completedCount: number
  totalCount: number
  expireTime: string
  currentAction?: ActionInfo
  recognitionResult?: FaceRecognitionResponse
}

/**
 * 动作信息
 */
export interface ActionInfo {
  actionType: number
  actionName: string
  actionTip: string
  completed: boolean
}

/**
 * 🔧 实时检测响应
 */
export interface RealtimeDetectionResponse {
  passed: boolean
  actionType: number
  actionName: string
  confidenceScore: number
  verificationDetails: string
  allActionsCompleted: boolean
  remainingActions: number
  nextAction?: ActionInfo
  failReason?: string
  processTimeMs?: number
}

/**
 * 动作验证响应
 */
export interface ActionVerificationResponse {
  passed: boolean
  actionType: number
  actionName: string
  confidenceScore: number
  verificationDetails: string
  allActionsCompleted: boolean
  remainingActions: number
  nextAction?: ActionInfo
  failReason?: string
}

/**
 * 人脸识别响应
 */
export interface FaceRecognitionResponse {
  success: boolean
  userId?: number
  userType?: number
  faceInfoId?: number
  similarityScore?: number
  qualityScore?: number
  livenessPass?: boolean
  totalTimeMs?: number
  failReason?: string
  recognitionTime?: string
  faceLocation?: FaceLocation
}

/**
 * 人脸位置
 */
export interface FaceLocation {
  top: number
  right: number
  bottom: number
  left: number
}

/**
 * 人脸注册请求
 */
export interface FaceRegisterRequest {
  userId: number
  userType: number
  faceType: number
  isPrimary?: boolean
}

/**
 * 识别记录查询参数
 */
export interface FaceRecognitionLogPageReqVO {
  pageNo?: number
  pageSize?: number
  userId?: number
  recognitionType?: number
  recognitionResult?: number
  hasLivenessCheck?: number
  beginTime?: Date
  endTime?: Date
}

// ==================== 活体检测 + 人脸识别 API ====================

export const LivenessFaceApi = {
  // ========== 活体检测会话管理 ==========

  /**
   * 开始活体检测会话
   */
  startLiveness: async (data: LivenessStartRequest) => {
    return await request.post({ url: `/member/face-recognition/start`, data })
  },

  /**
   * 🔧 实时帧检测
   * 用于视频流实时检测动作
   */
  realtimeDetect: async (data: FormData) => {
    return await request.upload({ url: `/member/face-recognition/realtime-detect`, data })
  },

  /**
   * 提交动作验证(保留兼容)
   */
  submitAction: async (data: FormData) => {
    return await request.upload({ url: `/member/face-recognition/submit-action`, data })
  },

  /**
   * 完成活体检测并进行人脸识别
   */
  completeLiveness: async (data: FormData) => {
    return await request.upload({ url: `/member/face-recognition/complete`, data })
  },

  /**
   * 取消活体检测会话
   */
  cancelLiveness: async (sessionId: string) => {
    return await request.post({
      url: `/member/face-recognition/cancel`,
      params: { sessionId }
    })
  },

  /**
   * 查询会话状态
   */
  getSessionStatus: async (sessionId: string) => {
    return await request.get({
      url: `/member/face-recognition/session-status`,
      params: { sessionId }
    })
  },

  // ========== 人脸注册管理 ==========

  /**
   * 注册证件照人脸
   */
  registerIdCardFace: async (data: FormData) => {
    return await request.upload({ url: `/member/face-recognition/register-idcard`, data })
  },

  /**
   * 注册活体照人脸
   */
  registerLivenessFace: async (data: FormData) => {
    return await request.upload({ url: `/member/face-recognition/register-liveness`, data })
  },

  /**
   * 查询用户人脸列表
   */
  getUserFaceList: async (params: { userId: number; userType: number }) => {
    return await request.get({ url: `/member/face-recognition/user-faces`, params })
  },

  /**
   * 删除人脸信息
   */
  deleteFace: async (id: number) => {
    return await request.delete({ url: `/member/face-recognition/delete-face?id=${id}` })
  },

  /**
   * 设置主要人脸
   */
  setPrimaryFace: async (id: number) => {
    return await request.post({ url: `/member/face-recognition/set-primary?id=${id}` })
  },

  // ========== 识别记录查询 ==========

  /**
   * 查询识别记录分页
   */
  getRecognitionLogPage: async (params: FaceRecognitionLogPageReqVO) => {
    return await request.get({ url: `/member/face-recognition/recognition-log/page`, params })
  },

  /**
   * 查询识别记录详情
   */
  getRecognitionLog: async (id: number) => {
    return await request.get({ url: `/member/face-recognition/recognition-log/get?id=${id}` })
  },

  /**
   * 导出识别记录 Excel
   */
  exportRecognitionLog: async (data: any) => {
    return await request.downloadPost({
      url: `/member/face-recognition/recognition-log/export-excel`,
      data
    })
  },

  // ========== 统计分析 ==========

  /**
   * 获取识别统计数据
   */
  getRecognitionStats: async (params: { beginTime?: Date; endTime?: Date }) => {
    return await request.get({ url: `/member/face-recognition/stats/recognition`, params })
  },

  /**
   * 获取活体检测成功率
   */
  getLivenessSuccessRate: async (params: { beginTime?: Date; endTime?: Date }) => {
    return await request.get({ url: `/member/face-recognition/stats/liveness-rate`, params })
  },

  /**
   * 获取各动作验证成功率
   */
  getActionSuccessRate: async (params: { beginTime?: Date; endTime?: Date }) => {
    return await request.get({ url: `/member/face-recognition/stats/action-rate`, params })
  },

  // ========== 系统配置 ==========

  /**
   * 获取系统配置参数
   */
  getSystemConfig: async () => {
    return await request.get({ url: `/member/face-recognition/config/get` })
  },

  /**
   * 更新系统配置参数
   */
  updateSystemConfig: async (data: any) => {
    return await request.post({ url: `/member/face-recognition/config/update`, data })
  },

  // ========== AI服务健康检查 ==========

  /**
   * AI服务健康检查
   */
  healthCheck: async () => {
    return await request.get({ url: `/member/face-recognition/health` })
  }
}

// ==================== 人脸信息管理 API (管理后台) ====================

export const FaceInfoApi = {
  /**
   * 查询人脸信息分页
   */
  getFaceInfoPage: async (params: any) => {
    return await request.get({ url: `/member/face-info/page`, params })
  },

  /**
   * 查询人脸信息详情
   */
  getFaceInfo: async (id: number) => {
    return await request.get({ url: `/member/face-info/get?id=${id}` })
  },

  /**
   * 删除人脸信息
   */
  deleteFaceInfo: async (id: number) => {
    return await request.delete({ url: `/member/face-info/delete?id=${id}` })
  },

  /**
   * 批量删除人脸信息
   */
  batchDeleteFaceInfo: async (ids: number[]) => {
    return await request.delete({ url: `/member/face-info/batch-delete`, data: ids })
  },

  /**
   * 导出人脸信息 Excel
   */
  exportFaceInfo: async (data: any) => {
    return await request.downloadPost({ url: `/member/face-info/export-excel`, data })
  }
}

// ==================== 活体检测会话管理 API (管理后台) ====================

export const LivenessSessionApi = {
  /**
   * 查询会话分页
   */
  getSessionPage: async (params: any) => {
    return await request.get({ url: `/member/face-liveness-session/page`, params })
  },

  /**
   * 查询会话详情
   */
  getSession: async (id: number) => {
    return await request.get({ url: `/member/face-liveness-session/get?id=${id}` })
  },

  /**
   * 查询会话的动作验证记录
   */
  getSessionActions: async (sessionId: string) => {
    return await request.get({
      url: `/member/face-liveness-session/actions`,
      params: { sessionId }
    })
  },

  /**
   * 导出会话记录 Excel
   */
  exportSession: async (data: any) => {
    return await request.downloadPost({ url: `/member/face-liveness-session/export-excel`, data })
  }
}
