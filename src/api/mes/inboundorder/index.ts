import request from '@/config/axios'

// 入库单 VO
export interface InboundOrderVO {
  id: number // 主键ID
  inboundNo: string // 入库单编号（租户内唯一）
  inboundType: number // 入库类型：1生产入库 2采购入库 3其他入库
  workOrderId: number // 关联工单ID（生产入库时填写）
  workOrderNo: string // 关联工单编号（冗余快照）
  status: number // 状态：0待审核 1已审核 2已驳回
  totalQty: number // 入库总数量
  approveUserId: number // 审核人用户ID
  approveTime: Date // 审核时间
  approveRemark: string // 审核备注
  remark: string // 入库备注
}

// 入库单 API
export const InboundOrderApi = {
  // 查询入库单分页
  getInboundOrderPage: async (params: any) => {
    return await request.get({ url: `/mes/inbound-order/page`, params })
  },

  // 查询入库单详情
  getInboundOrder: async (id: number) => {
    return await request.get({ url: `/mes/inbound-order/get?id=` + id })
  },

  // 新增入库单
  createInboundOrder: async (data: InboundOrderVO) => {
    return await request.post({ url: `/mes/inbound-order/create`, data })
  },

  // 修改入库单
  updateInboundOrder: async (data: InboundOrderVO) => {
    return await request.put({ url: `/mes/inbound-order/update`, data })
  },

  // 删除入库单
  deleteInboundOrder: async (id: number) => {
    return await request.delete({ url: `/mes/inbound-order/delete?id=` + id })
  },

  // 导出入库单 Excel
  exportInboundOrder: async (params) => {
    return await request.download({ url: `/mes/inbound-order/export-excel`, params })
  }
}