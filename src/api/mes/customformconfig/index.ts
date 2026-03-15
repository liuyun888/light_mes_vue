import request from '@/config/axios'

// 自定义表单配置（功能开关） VO
export interface CustomFormConfigVO {
  id: number // 主键ID
  formType: number // 表单类型：1销售订单 2生产计划 3装配工单
  status: number // 状态：0停用 1启用
}

// 自定义表单配置（功能开关） API
export const CustomFormConfigApi = {
  // 查询自定义表单配置（功能开关）分页
  getCustomFormConfigPage: async (params: any) => {
    return await request.get({ url: `/mes/custom-form-config/page`, params })
  },

  // 查询自定义表单配置（功能开关）详情
  getCustomFormConfig: async (id: number) => {
    return await request.get({ url: `/mes/custom-form-config/get?id=` + id })
  },

  // 新增自定义表单配置（功能开关）
  createCustomFormConfig: async (data: CustomFormConfigVO) => {
    return await request.post({ url: `/mes/custom-form-config/create`, data })
  },

  // 修改自定义表单配置（功能开关）
  updateCustomFormConfig: async (data: CustomFormConfigVO) => {
    return await request.put({ url: `/mes/custom-form-config/update`, data })
  },

  // 删除自定义表单配置（功能开关）
  deleteCustomFormConfig: async (id: number) => {
    return await request.delete({ url: `/mes/custom-form-config/delete?id=` + id })
  },

  // 导出自定义表单配置（功能开关） Excel
  exportCustomFormConfig: async (params) => {
    return await request.download({ url: `/mes/custom-form-config/export-excel`, params })
  }
}