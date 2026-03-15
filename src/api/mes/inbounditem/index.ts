import request from '@/config/axios'

// 入库单明细 VO
export interface InboundItemVO {
  id: number // 主键ID
  inboundOrderId: number // 入库单ID，关联 mes_inbound_order.id
  productId: number // 产品ID
  productName: string // 产品名称（快照）
  productCode: string // 产品编号（快照）
  qty: number // 入库数量
  unitId: number // 计量单位ID（快照）
  unitName: string // 计量单位名称（快照）
  remark: string // 明细备注
}

// 入库单明细 API
export const InboundItemApi = {
  // 查询入库单明细分页
  getInboundItemPage: async (params: any) => {
    return await request.get({ url: `/mes/inbound-item/page`, params })
  },

  // 查询入库单明细详情
  getInboundItem: async (id: number) => {
    return await request.get({ url: `/mes/inbound-item/get?id=` + id })
  },

  // 新增入库单明细
  createInboundItem: async (data: InboundItemVO) => {
    return await request.post({ url: `/mes/inbound-item/create`, data })
  },

  // 修改入库单明细
  updateInboundItem: async (data: InboundItemVO) => {
    return await request.put({ url: `/mes/inbound-item/update`, data })
  },

  // 删除入库单明细
  deleteInboundItem: async (id: number) => {
    return await request.delete({ url: `/mes/inbound-item/delete?id=` + id })
  },

  // 导出入库单明细 Excel
  exportInboundItem: async (params) => {
    return await request.download({ url: `/mes/inbound-item/export-excel`, params })
  }
}