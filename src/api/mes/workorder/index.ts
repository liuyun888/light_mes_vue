import request from '@/config/axios'

// 生产工单 VO
export interface WorkOrderVO {
  id: number // 主键ID
  orderNo: string // 工单编号（租户内唯一）
  productId: number // 产品ID
  productName: string // 产品名称（快照，创建时固化）
  productCode: string // 产品编号（快照，创建时固化）
  routeId: number // 工艺路线ID（快照来源，可为空）
  procedureIds?: number[] // 手动选择的工序ID列表（与 routeId 二选一）
  status: number // 工单状态：0未开始 1执行中 2已结束 3已取消
  planQty: number // 计划数量
  goodQty: number // 累计良品数（报工汇总）
  defectQty: number // 累计不良品数（报工汇总）
  planStart: Date // 计划开始时间
  planEnd: Date // 计划结束时间
  actualStart: Date // 实际开始时间（点击"开始"时自动填充）
  actualEnd: Date // 实际结束时间（点击"结束"时自动填充）
  qrCodeUrl: string // 工单二维码图片OSS URL（异步生成）
  customFields: string // 自定义字段 JSON Map<String,Object>
  remark: string // 备注
}

// 生产工单 API
export const WorkOrderApi = {
  // 查询生产工单分页
  getWorkOrderPage: async (params: any) => {
    return await request.get({ url: `/mes/work-order/page`, params })
  },

  // 查询生产工单详情
  getWorkOrder: async (id: number) => {
    return await request.get({ url: `/mes/work-order/get?id=` + id })
  },

  // 新增生产工单
  createWorkOrder: async (data: WorkOrderVO) => {
    return await request.post({ url: `/mes/work-order/create`, data })
  },

  // 修改生产工单
  updateWorkOrder: async (data: WorkOrderVO) => {
    return await request.put({ url: `/mes/work-order/update`, data })
  },

  // 删除生产工单
  deleteWorkOrder: async (id: number) => {
    return await request.delete({ url: `/mes/work-order/delete?id=` + id })
  },

  // 开始工单
  startWorkOrder: async (id: number) => {
    return await request.put({ url: `/mes/work-order/start?id=` + id })
  },

  // 撤回工单
  recallWorkOrder: async (id: number) => {
    return await request.put({ url: `/mes/work-order/recall?id=` + id })
  },

  // 结束工单
  finishWorkOrder: async (id: number) => {
    return await request.put({ url: `/mes/work-order/finish?id=` + id })
  },

  // 取消工单
  cancelWorkOrder: async (id: number) => {
    return await request.put({ url: `/mes/work-order/cancel?id=` + id })
  },

  // 复制工单
  copyWorkOrder: async (id: number) => {
    return await request.post({ url: `/mes/work-order/copy?id=` + id })
  },

  // 导出生产工单 Excel
  exportWorkOrder: async (params) => {
    return await request.download({ url: `/mes/work-order/export-excel`, params })
  }
}