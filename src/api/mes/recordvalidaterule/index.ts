import request from '@/config/axios'

// 报工表单提交校验规则 VO
export interface RecordValidateRuleVO {
  id: number // 主键ID
  name: string // 规则名称
  status: number // 状态：0停用 1启用
  ruleExpr: string // 校验表达式（支持变量：${good_qty}/${defect_qty}/${plan_qty}等）
  errorMsg: string // 校验不通过时的错误提示
  sort: number // 排序（数字小优先执行）
}

// 报工表单提交校验规则 API
export const RecordValidateRuleApi = {
  // 查询报工表单提交校验规则分页
  getRecordValidateRulePage: async (params: any) => {
    return await request.get({ url: `/mes/record-validate-rule/page`, params })
  },

  // 查询报工表单提交校验规则详情
  getRecordValidateRule: async (id: number) => {
    return await request.get({ url: `/mes/record-validate-rule/get?id=` + id })
  },

  // 新增报工表单提交校验规则
  createRecordValidateRule: async (data: RecordValidateRuleVO) => {
    return await request.post({ url: `/mes/record-validate-rule/create`, data })
  },

  // 修改报工表单提交校验规则
  updateRecordValidateRule: async (data: RecordValidateRuleVO) => {
    return await request.put({ url: `/mes/record-validate-rule/update`, data })
  },

  // 删除报工表单提交校验规则
  deleteRecordValidateRule: async (id: number) => {
    return await request.delete({ url: `/mes/record-validate-rule/delete?id=` + id })
  },

  // 导出报工表单提交校验规则 Excel
  exportRecordValidateRule: async (params) => {
    return await request.download({ url: `/mes/record-validate-rule/export-excel`, params })
  }
}