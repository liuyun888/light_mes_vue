import request from '@/config/axios'

/** 首页看板聚合 */
export const getDashboardHome = (params?: {
  taskTimeRange?: string
  taskIncludeNotStart?: boolean
}) => {
  return request.get({ url: '/mes/dashboard/home', params })
}

export const getTaskProgress = (params?: { timeRange?: string; includeNotStart?: boolean }) => {
  return request.get({ url: '/mes/dashboard/task-progress', params })
}

export const getWorkOrderProgressPage = (params: any) => {
  return request.get({ url: '/mes/dashboard/work-order-progress/page', params })
}

export const getRealtimeBroadcast = (params?: { limit?: number }) => {
  return request.get({ url: '/mes/dashboard/realtime-broadcast', params })
}

export const getPerformanceMetrics = (params?: { timeRange?: string }) => {
  return request.get({ url: '/mes/dashboard/performance-metrics', params })
}

export const getWorkOrderTabCounts = () => {
  return request.get({ url: '/mes/dashboard/work-order-tab-counts' })
}

export const getBoardData = () => {
  return request.get({ url: '/mes/board/data' })
}
