import request from '@/config/axios'

// 工序定义 VO
export interface ProcedureVO {
  id: number // 主键ID
  name: string // 工序名称
  pricingType: number // 计价方式：1计件 2计时 3混合
  reportRatio: number // 报工数配比，默认1.00，如0.5表示报工2个等于良品1个
  allowedUsers: string // 报工权限用户ID列表 JSON Array<Long>
  defectItemIds: string // 关联不良品项ID列表 JSON Array<Long>
  collectFields: string // 采集数据字段配置 JSON Array<CollectFieldVO>
  guideContent: string // 作业指导书，HTML富文本内容
  guideImages: string // 作业指导图片URL列表 JSON Array<String>
  remark: string // 备注
}

// 工序定义 API
export const ProcedureApi = {
  // 查询工序定义分页
  getProcedurePage: async (params: any) => {
    return await request.get({ url: `/mes/procedure/page`, params })
  },

  // 查询工序定义详情
  getProcedure: async (id: number) => {
    return await request.get({ url: `/mes/procedure/get?id=` + id })
  },

  // 新增工序定义
  createProcedure: async (data: ProcedureVO) => {
    return await request.post({ url: `/mes/procedure/create`, data })
  },

  // 修改工序定义
  updateProcedure: async (data: ProcedureVO) => {
    return await request.put({ url: `/mes/procedure/update`, data })
  },

  // 删除工序定义
  deleteProcedure: async (id: number) => {
    return await request.delete({ url: `/mes/procedure/delete?id=` + id })
  },

  // 导出工序定义 Excel
  exportProcedure: async (params) => {
    return await request.download({ url: `/mes/procedure/export-excel`, params })
  }
}