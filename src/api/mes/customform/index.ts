import request from '@/config/axios'

// 自定义表单单据（批量工单来源） VO
export interface CustomFormVO {
  id: number // 主键ID
  formType: number // 表单类型：1销售订单 2生产计划 3装配工单
  formNo: string // 单据编号（租户内唯一）
  status: number // 状态：0草稿 1已提交
  remark: string // 备注
}

// 自定义表单单据（批量工单来源） API
export const CustomFormApi = {
  // 查询自定义表单单据（批量工单来源）分页
  getCustomFormPage: async (params: any) => {
    return await request.get({ url: `/mes/custom-form/page`, params })
  },

  // 查询自定义表单单据（批量工单来源）详情
  getCustomForm: async (id: number) => {
    return await request.get({ url: `/mes/custom-form/get?id=` + id })
  },

  // 新增自定义表单单据（批量工单来源）
  createCustomForm: async (data: CustomFormVO) => {
    return await request.post({ url: `/mes/custom-form/create`, data })
  },

  // 修改自定义表单单据（批量工单来源）
  updateCustomForm: async (data: CustomFormVO) => {
    return await request.put({ url: `/mes/custom-form/update`, data })
  },

  // 删除自定义表单单据（批量工单来源）
  deleteCustomForm: async (id: number) => {
    return await request.delete({ url: `/mes/custom-form/delete?id=` + id })
  },

  // 导出自定义表单单据（批量工单来源） Excel
  exportCustomForm: async (params) => {
    return await request.download({ url: `/mes/custom-form/export-excel`, params })
  }
}