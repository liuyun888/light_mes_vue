import request from '@/config/axios'

// 编号规则配置 VO
export interface NoRuleVO {
  id: number // 主键ID
  bizType: string // 业务类型：work_order / inbound / outbound / product等
  prefix: string // 编号前缀，如 WO / IN / OUT
  hasDate: boolean // 是否包含日期：0否 1是
  dateFormat: string // 日期格式，如 yyyyMMdd / yyyyMM
  seqLength: number // 流水号长度（4位=0001-9999）
  seqReset: string // 流水号重置周期：daily（每日）/ monthly（每月）/ never（永不）
  preview: string // 预览示例（展示用，系统自动计算填充）
}

// 编号规则配置 API
export const NoRuleApi = {
  // 查询编号规则配置分页
  getNoRulePage: async (params: any) => {
    return await request.get({ url: `/mes/no-rule/page`, params })
  },

  // 查询编号规则配置详情
  getNoRule: async (id: number) => {
    return await request.get({ url: `/mes/no-rule/get?id=` + id })
  },

  // 新增编号规则配置
  createNoRule: async (data: NoRuleVO) => {
    return await request.post({ url: `/mes/no-rule/create`, data })
  },

  // 修改编号规则配置
  updateNoRule: async (data: NoRuleVO) => {
    return await request.put({ url: `/mes/no-rule/update`, data })
  },

  // 删除编号规则配置
  deleteNoRule: async (id: number) => {
    return await request.delete({ url: `/mes/no-rule/delete?id=` + id })
  },

  // 导出编号规则配置 Excel
  exportNoRule: async (params) => {
    return await request.download({ url: `/mes/no-rule/export-excel`, params })
  }
}