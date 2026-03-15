import request from '@/config/axios'

// 列配置（用户级别） VO
export interface ColumnConfigVO {
  id: number // 主键ID
  userId: number // 用户ID
  pageCode: string // 页面编码，如：work_order_list / task_list
  config: string // 列配置 JSON Array，格式：[{field,label,visible,sort}]
}

// 列配置（用户级别） API
export const ColumnConfigApi = {
  // 查询列配置（用户级别）分页
  getColumnConfigPage: async (params: any) => {
    return await request.get({ url: `/mes/column-config/page`, params })
  },

  // 查询列配置（用户级别）详情
  getColumnConfig: async (id: number) => {
    return await request.get({ url: `/mes/column-config/get?id=` + id })
  },

  // 新增列配置（用户级别）
  createColumnConfig: async (data: ColumnConfigVO) => {
    return await request.post({ url: `/mes/column-config/create`, data })
  },

  // 修改列配置（用户级别）
  updateColumnConfig: async (data: ColumnConfigVO) => {
    return await request.put({ url: `/mes/column-config/update`, data })
  },

  // 删除列配置（用户级别）
  deleteColumnConfig: async (id: number) => {
    return await request.delete({ url: `/mes/column-config/delete?id=` + id })
  },

  // 导出列配置（用户级别） Excel
  exportColumnConfig: async (params) => {
    return await request.download({ url: `/mes/column-config/export-excel`, params })
  }
}