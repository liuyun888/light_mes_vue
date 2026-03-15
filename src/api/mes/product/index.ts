import request from '@/config/axios'

// 产品定义 VO
export interface ProductVO {
  id: number // 主键ID
  code: string // 产品编号（创建后不可修改）
  name: string // 产品名称
  spec: string // 规格型号
  unitId: number // 计量单位ID，关联 mes_unit.id
  defaultRouteId: number // 默认工艺路线ID，关联 mes_route.id
  stockQty: number // 当前库存数量（由入库/出库自动维护）
  stockWarnQty: number // 库存预警数量，低于该值时报警
  customFields: string // 自定义字段 JSON Map<String,Object>
  remark: string // 备注
}

// 产品定义 API
export const ProductApi = {
  // 查询产品定义分页
  getProductPage: async (params: any) => {
    return await request.get({ url: `/mes/product/page`, params })
  },

  // 查询产品定义详情
  getProduct: async (id: number) => {
    return await request.get({ url: `/mes/product/get?id=` + id })
  },

  // 新增产品定义
  createProduct: async (data: ProductVO) => {
    return await request.post({ url: `/mes/product/create`, data })
  },

  // 修改产品定义
  updateProduct: async (data: ProductVO) => {
    return await request.put({ url: `/mes/product/update`, data })
  },

  // 删除产品定义
  deleteProduct: async (id: number) => {
    return await request.delete({ url: `/mes/product/delete?id=` + id })
  },

  // 导出产品定义 Excel
  exportProduct: async (params) => {
    return await request.download({ url: `/mes/product/export-excel`, params })
  }
}