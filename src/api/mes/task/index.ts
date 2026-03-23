import request from '@/config/axios'

/** 工序任务 VO（列表/详情扩展字段） */
export interface TaskVO {
  id: number
  workOrderId: number
  procedureId: number
  procedureName: string
  seq: number
  status: number
  pricingType: number
  planQty: number
  goodQty: number
  defectQty: number
  reportRatio: number
  assigneeIds: string
  planStart: string
  planEnd: string
  createTime: string
  workOrderNo?: string
  productName?: string
  assigneeNames?: string
  statusName?: string
  progressPercent?: number
  orderStatus?: number
  recordCount?: number
}

export interface TaskAssignReq {
  taskId: number
  userIds: number[]
}

export interface TaskUpdatePartialReq {
  id: number
  reportRatio?: number
  planQty?: number
  planStart?: string
  planEnd?: string
}

export const TaskApi = {
  getTaskPage: async (params: any) => {
    return await request.get({ url: `/mes/task/page`, params })
  },

  /** 任务详情（含报工条数） */
  getTaskDetail: async (id: number) => {
    return await request.get({ url: `/mes/task/detail?id=` + id })
  },

  getTask: async (id: number) => {
    return await request.get({ url: `/mes/task/get?id=` + id })
  },

  createTask: async (data: TaskVO) => {
    return await request.post({ url: `/mes/task/create`, data })
  },

  updateTask: async (data: TaskVO) => {
    return await request.put({ url: `/mes/task/update`, data })
  },

  updateTaskPartial: async (data: TaskUpdatePartialReq) => {
    return await request.put({ url: `/mes/task/update-partial`, data })
  },

  assignTask: async (data: TaskAssignReq) => {
    return await request.post({ url: `/mes/task/assign`, data })
  },

  deleteTask: async (id: number) => {
    return await request.delete({ url: `/mes/task/delete?id=` + id })
  },

  listByWorkOrder: async (workOrderId: number) => {
    return await request.get({
      url: `/mes/task/list-by-work-order`,
      params: { workOrderId }
    })
  },

  exportTask: async (params) => {
    return await request.download({ url: `/mes/task/export-excel`, params })
  }
}
