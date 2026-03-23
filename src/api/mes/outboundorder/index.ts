import request from '@/config/axios'

export interface OutboundOrderItemLineVO {
  productId?: number
  qty?: number
  remark?: string
}

// 出库单 VO
export interface OutboundOrderVO {
  id?: number
  outboundNo?: string
  outboundType?: number
  workOrderId?: number
  workOrderNo?: string
  status?: number
  totalQty?: number
  approveUserId?: number
  approveTime?: Date
  approveRemark?: string
  remark?: string
  items?: OutboundOrderItemLineVO[]
}

export interface OutboundOrderDetailVO extends OutboundOrderVO {
  items?: Array<
    OutboundOrderItemLineVO & {
      id?: number
      productName?: string
      productCode?: string
    }
  >
}

// 出库单 API
export const OutboundOrderApi = {
  getOutboundOrderPage: async (params: any) => {
    return await request.get({ url: `/mes/outbound-order/page`, params })
  },

  getOutboundOrder: async (id: number) => {
    return await request.get({ url: `/mes/outbound-order/get?id=` + id })
  },

  getOutboundOrderDetail: async (id: number) => {
    return await request.get({ url: `/mes/outbound-order/get-detail?id=` + id })
  },

  createOutboundOrder: async (data: OutboundOrderVO) => {
    return await request.post({ url: `/mes/outbound-order/create`, data })
  },

  updateOutboundOrder: async (data: OutboundOrderVO) => {
    return await request.put({ url: `/mes/outbound-order/update`, data })
  },

  deleteOutboundOrder: async (id: number) => {
    return await request.delete({ url: `/mes/outbound-order/delete?id=` + id })
  },

  approveOutboundOrder: async (data: { id: number; approveRemark?: string }) => {
    return await request.post({ url: `/mes/outbound-order/approve`, data })
  },

  rejectOutboundOrder: async (data: { id: number; approveRemark?: string }) => {
    return await request.post({ url: `/mes/outbound-order/reject`, data })
  },

  exportOutboundOrder: async (params) => {
    return await request.download({ url: `/mes/outbound-order/export-excel`, params })
  }
}
