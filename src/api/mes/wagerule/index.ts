import request from '@/config/axios'

// 绩效工资匹配规则 VO
export interface WageRuleVO {
  id: number // 主键ID
  status: number // 状态：0草稿 1执行中
  dimensions: string // 取数维度 JSON Array<String>，如 ["product","procedure","user"]
  priority: string // 优先级组合 JSON Array<Array<String>>，如 [["product","procedure"],["procedure"]]
  remark: string // 备注
}

// 绩效工资匹配规则 API
export const WageRuleApi = {
  // 查询绩效工资匹配规则分页
  getWageRulePage: async (params: any) => {
    return await request.get({ url: `/mes/wage-rule/page`, params })
  },

  // 查询绩效工资匹配规则详情
  getWageRule: async (id: number) => {
    return await request.get({ url: `/mes/wage-rule/get?id=` + id })
  },

  // 新增绩效工资匹配规则
  createWageRule: async (data: WageRuleVO) => {
    return await request.post({ url: `/mes/wage-rule/create`, data })
  },

  // 修改绩效工资匹配规则
  updateWageRule: async (data: WageRuleVO) => {
    return await request.put({ url: `/mes/wage-rule/update`, data })
  },

  // 删除绩效工资匹配规则
  deleteWageRule: async (id: number) => {
    return await request.delete({ url: `/mes/wage-rule/delete?id=` + id })
  },

  // 导出绩效工资匹配规则 Excel
  exportWageRule: async (params) => {
    return await request.download({ url: `/mes/wage-rule/export-excel`, params })
  }
}