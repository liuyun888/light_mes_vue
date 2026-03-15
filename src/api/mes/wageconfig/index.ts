import request from '@/config/axios'

// 绩效工资配置（工价明细） VO
export interface WageConfigVO {
  id: number // 主键ID
  productId: number // 产品ID（维度含product时必填）
  procedureId: number // 工序ID（维度含procedure时必填）
  userId: number // 用户ID（维度含user时必填）
  pricingType: number // 计价方式：1计件 2计时
  unitPrice: number // 工资单价（元/件 或 元/小时）
  stdQtyPerHour: number // 标准时产（个/小时），可为空
  stdMinutesPerItem: number // 标准工时（分钟/个），可为空
  remark: string // 备注
}

// 绩效工资配置（工价明细） API
export const WageConfigApi = {
  // 查询绩效工资配置（工价明细）分页
  getWageConfigPage: async (params: any) => {
    return await request.get({ url: `/mes/wage-config/page`, params })
  },

  // 查询绩效工资配置（工价明细）详情
  getWageConfig: async (id: number) => {
    return await request.get({ url: `/mes/wage-config/get?id=` + id })
  },

  // 新增绩效工资配置（工价明细）
  createWageConfig: async (data: WageConfigVO) => {
    return await request.post({ url: `/mes/wage-config/create`, data })
  },

  // 修改绩效工资配置（工价明细）
  updateWageConfig: async (data: WageConfigVO) => {
    return await request.put({ url: `/mes/wage-config/update`, data })
  },

  // 删除绩效工资配置（工价明细）
  deleteWageConfig: async (id: number) => {
    return await request.delete({ url: `/mes/wage-config/delete?id=` + id })
  },

  // 导出绩效工资配置（工价明细） Excel
  exportWageConfig: async (params) => {
    return await request.download({ url: `/mes/wage-config/export-excel`, params })
  }
}