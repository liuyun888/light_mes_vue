import request from '@/config/axios'

// 操作日志（工单/任务/报工/库存变更记录） VO
export interface OperationLogVO {
  id: number // 主键ID
  bizType: number // 业务类型：1工单 2任务 3报工 4入库 5出库
  bizId: number // 业务对象ID
  bizNo: string // 业务对象编号（快照，如工单编号）
  opType: string // 操作类型：CREATE/UPDATE/DELETE/START/FINISH/CANCEL/APPROVE/REJECT等
  opUserId: number // 操作人用户ID
  opUserName: string // 操作人姓名（快照）
  opTime: Date // 操作时间
  opContent: string // 操作内容描述（变更前后对比JSON）
}

// 操作日志（工单/任务/报工/库存变更记录） API
export const OperationLogApi = {
  // 查询操作日志（工单/任务/报工/库存变更记录）分页
  getOperationLogPage: async (params: any) => {
    return await request.get({ url: `/mes/operation-log/page`, params })
  },

  // 查询操作日志（工单/任务/报工/库存变更记录）详情
  getOperationLog: async (id: number) => {
    return await request.get({ url: `/mes/operation-log/get?id=` + id })
  },

  // 新增操作日志（工单/任务/报工/库存变更记录）
  createOperationLog: async (data: OperationLogVO) => {
    return await request.post({ url: `/mes/operation-log/create`, data })
  },

  // 修改操作日志（工单/任务/报工/库存变更记录）
  updateOperationLog: async (data: OperationLogVO) => {
    return await request.put({ url: `/mes/operation-log/update`, data })
  },

  // 删除操作日志（工单/任务/报工/库存变更记录）
  deleteOperationLog: async (id: number) => {
    return await request.delete({ url: `/mes/operation-log/delete?id=` + id })
  },

  // 导出操作日志（工单/任务/报工/库存变更记录） Excel
  exportOperationLog: async (params) => {
    return await request.download({ url: `/mes/operation-log/export-excel`, params })
  }
}