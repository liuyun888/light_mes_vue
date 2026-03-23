import request from '@/config/axios'

/** 入库明细行（保存） */
export interface InboundOrderItemLineVO {
  productId?: number
  qty?: number
  remark?: string
}

// 入库单 VO
export interface InboundOrderVO {
  id?: number
  inboundNo?: string
  inboundType?: number
  workOrderId?: number
  workOrderNo?: string
  status?: number
  totalQty?: number
  approveUserId?: number
  approveTime?: Date
  approveRemark?: string
  remark?: string
  items?: InboundOrderItemLineVO[]
}

export interface InboundOrderDetailVO extends InboundOrderVO {
  items?: Array<
    InboundOrderItemLineVO & {
      id?: number
      productName?: string
      productCode?: string
    }
  >
}

// 入库单 API
export const InboundOrderApi = {
  getInboundOrderPage: async (params: any) => {
    return await request.get({ url: `/mes/inbound-order/page`, params })
  },

  getInboundOrder: async (id: number) => {
    return await request.get({ url: `/mes/inbound-order/get?id=` + id })
  },

  getInboundOrderDetail: async (id: number) => {
    return await request.get({ url: `/mes/inbound-order/get-detail?id=` + id })
  },

  createInboundOrder: async (data: InboundOrderVO) => {
    return await request.post({ url: `/mes/inbound-order/create`, data })
  },

  updateInboundOrder: async (data: InboundOrderVO) => {
    return await request.put({ url: `/mes/inbound-order/update`, data })
  },

  deleteInboundOrder: async (id: number) => {
    return await request.delete({ url: `/mes/inbound-order/delete?id=` + id })
  },

  approveInboundOrder: async (data: { id: number; approveRemark?: string }) => {
    return await request.post({ url: `/mes/inbound-order/approve`, data })
  },

  rejectInboundOrder: async (data: { id: number; approveRemark?: string }) => {
    return await request.post({ url: `/mes/inbound-order/reject`, data })
  },

  exportInboundOrder: async (params) => {
    return await request.download({ url: `/mes/inbound-order/export-excel`, params })
  }
}
