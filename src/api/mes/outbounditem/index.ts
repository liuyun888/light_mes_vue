import request from '@/config/axios'

// 出库单明细 VO
export interface OutboundItemVO {
  id: number // 主键ID
  outboundOrderId: number // 出库单ID，关联 mes_outbound_order.id
  productId: number // 产品ID
  productName: string // 产品名称（快照）
  productCode: string // 产品编号（快照）
  qty: number // 出库数量
  unitId: number // 计量单位ID（快照）
  unitName: string // 计量单位名称（快照）
  remark: string // 明细备注
}

// 出库单明细 API
export const OutboundItemApi = {
  // 查询出库单明细分页
  getOutboundItemPage: async (params: any) => {
    return await request.get({ url: `/mes/outbound-item/page`, params })
  },

  // 查询出库单明细详情
  getOutboundItem: async (id: number) => {
    return await request.get({ url: `/mes/outbound-item/get?id=` + id })
  },

  // 新增出库单明细
  createOutboundItem: async (data: OutboundItemVO) => {
    return await request.post({ url: `/mes/outbound-item/create`, data })
  },

  // 修改出库单明细
  updateOutboundItem: async (data: OutboundItemVO) => {
    return await request.put({ url: `/mes/outbound-item/update`, data })
  },

  // 删除出库单明细
  deleteOutboundItem: async (id: number) => {
    return await request.delete({ url: `/mes/outbound-item/delete?id=` + id })
  },

  // 导出出库单明细 Excel
  exportOutboundItem: async (params) => {
    return await request.download({ url: `/mes/outbound-item/export-excel`, params })
  }
}