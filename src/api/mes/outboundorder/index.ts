import request from '@/config/axios'

// 出库单 VO
export interface OutboundOrderVO {
  id: number // 主键ID
  outboundNo: string // 出库单编号（租户内唯一）
  outboundType: number // 出库类型：1生产领料 2销售出库 3其他出库
  workOrderId: number // 关联工单ID（生产领料时填写）
  workOrderNo: string // 关联工单编号（冗余快照）
  status: number // 状态：0待审核 1已审核 2已驳回
  totalQty: number // 出库总数量
  approveUserId: number // 审核人用户ID
  approveTime: Date // 审核时间
  approveRemark: string // 审核备注
  remark: string // 出库备注
}

// 出库单 API
export const OutboundOrderApi = {
  // 查询出库单分页
  getOutboundOrderPage: async (params: any) => {
    return await request.get({ url: `/mes/outbound-order/page`, params })
  },

  // 查询出库单详情
  getOutboundOrder: async (id: number) => {
    return await request.get({ url: `/mes/outbound-order/get?id=` + id })
  },

  // 新增出库单
  createOutboundOrder: async (data: OutboundOrderVO) => {
    return await request.post({ url: `/mes/outbound-order/create`, data })
  },

  // 修改出库单
  updateOutboundOrder: async (data: OutboundOrderVO) => {
    return await request.put({ url: `/mes/outbound-order/update`, data })
  },

  // 删除出库单
  deleteOutboundOrder: async (id: number) => {
    return await request.delete({ url: `/mes/outbound-order/delete?id=` + id })
  },

  // 导出出库单 Excel
  exportOutboundOrder: async (params) => {
    return await request.download({ url: `/mes/outbound-order/export-excel`, params })
  }
}