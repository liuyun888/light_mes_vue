import request from '@/config/axios'

// 自定义字段配置（各模块扩展字段定义） VO
export interface CustomFieldVO {
  id: number // 主键ID
  bizType: number // 业务类型：1产品 2工序 3工单 4报工 5用户
  fieldKey: string // 字段Key（英文，同租户同bizType下唯一，代码引用用）
  fieldName: string // 字段显示名称
  fieldType: number // 字段类型：1文本 2数字 3时间 4拍照 5单选 6复选 7公式 8关联对象 9关联属性
  required: boolean // 是否必填：0否 1是
  options: string // 选项列表（type=5/6时必填）JSON Array<String>
  formula: string // 公式表达式（type=7时填写）
  refBizType: number // 关联对象业务类型（type=8时必填）
  refField: string // 关联属性字段Key（type=9时必填）
  sort: number // 显示排序
  remark: string // 备注
}

// 自定义字段配置（各模块扩展字段定义） API
export const CustomFieldApi = {
  // 查询自定义字段配置（各模块扩展字段定义）分页
  getCustomFieldPage: async (params: any) => {
    return await request.get({ url: `/mes/custom-field/page`, params })
  },

  // 查询自定义字段配置（各模块扩展字段定义）详情
  getCustomField: async (id: number) => {
    return await request.get({ url: `/mes/custom-field/get?id=` + id })
  },

  // 新增自定义字段配置（各模块扩展字段定义）
  createCustomField: async (data: CustomFieldVO) => {
    return await request.post({ url: `/mes/custom-field/create`, data })
  },

  // 修改自定义字段配置（各模块扩展字段定义）
  updateCustomField: async (data: CustomFieldVO) => {
    return await request.put({ url: `/mes/custom-field/update`, data })
  },

  // 删除自定义字段配置（各模块扩展字段定义）
  deleteCustomField: async (id: number) => {
    return await request.delete({ url: `/mes/custom-field/delete?id=` + id })
  },

  // 导出自定义字段配置（各模块扩展字段定义） Excel
  exportCustomField: async (params) => {
    return await request.download({ url: `/mes/custom-field/export-excel`, params })
  }
}