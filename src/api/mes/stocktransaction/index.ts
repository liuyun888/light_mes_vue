import request from '@/config/axios'

// 库存收发明细流水 VO
export interface StockTransactionVO {
  id: number // 主键ID
  productId: number // 产品ID
  productName: string // 产品名称（快照）
  productCode: string // 产品编号（快照）
  bizType: number // 业务类型：1入库 2出库
  bizId: number // 关联业务单据ID（入库单/出库单ID）
  bizNo: string // 关联业务单据编号（快照）
  qty: number // 变动数量（正数入库，负数出库）
  beforeQty: number // 变动前库存数量
  afterQty: number // 变动后库存数量
  remark: string // 备注
}

// 库存收发明细流水 API
export const StockTransactionApi = {
  // 查询库存收发明细流水分页
  getStockTransactionPage: async (params: any) => {
    return await request.get({ url: `/mes/stock-transaction/page`, params })
  },

  // 查询库存收发明细流水详情
  getStockTransaction: async (id: number) => {
    return await request.get({ url: `/mes/stock-transaction/get?id=` + id })
  },

  // 新增库存收发明细流水
  createStockTransaction: async (data: StockTransactionVO) => {
    return await request.post({ url: `/mes/stock-transaction/create`, data })
  },

  // 修改库存收发明细流水
  updateStockTransaction: async (data: StockTransactionVO) => {
    return await request.put({ url: `/mes/stock-transaction/update`, data })
  },

  // 删除库存收发明细流水
  deleteStockTransaction: async (id: number) => {
    return await request.delete({ url: `/mes/stock-transaction/delete?id=` + id })
  },

  // 导出库存收发明细流水 Excel
  exportStockTransaction: async (params) => {
    return await request.download({ url: `/mes/stock-transaction/export-excel`, params })
  }
}