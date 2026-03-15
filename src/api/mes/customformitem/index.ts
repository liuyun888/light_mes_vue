import request from '@/config/axios'

// 自定义表单明细（每行对应一个工单） VO
export interface CustomFormItemVO {
  id: number // 主键ID
  formId: number // 表单单据ID，关联 mes_custom_form.id
  productId: number // 产品ID
  productName: string // 产品名称（快照）
  planQty: number // 计划数量
  workOrderId: number // 生成的工单ID，关联 mes_work_order.id
  customFields: string // 工单自定义字段 JSON Map<String,Object>
}

// 自定义表单明细（每行对应一个工单） API
export const CustomFormItemApi = {
  // 查询自定义表单明细（每行对应一个工单）分页
  getCustomFormItemPage: async (params: any) => {
    return await request.get({ url: `/mes/custom-form-item/page`, params })
  },

  // 查询自定义表单明细（每行对应一个工单）详情
  getCustomFormItem: async (id: number) => {
    return await request.get({ url: `/mes/custom-form-item/get?id=` + id })
  },

  // 新增自定义表单明细（每行对应一个工单）
  createCustomFormItem: async (data: CustomFormItemVO) => {
    return await request.post({ url: `/mes/custom-form-item/create`, data })
  },

  // 修改自定义表单明细（每行对应一个工单）
  updateCustomFormItem: async (data: CustomFormItemVO) => {
    return await request.put({ url: `/mes/custom-form-item/update`, data })
  },

  // 删除自定义表单明细（每行对应一个工单）
  deleteCustomFormItem: async (id: number) => {
    return await request.delete({ url: `/mes/custom-form-item/delete?id=` + id })
  },

  // 导出自定义表单明细（每行对应一个工单） Excel
  exportCustomFormItem: async (params) => {
    return await request.download({ url: `/mes/custom-form-item/export-excel`, params })
  }
}