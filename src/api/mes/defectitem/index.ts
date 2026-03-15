import request from '@/config/axios'

// 不良品项 VO
export interface DefectItemVO {
  id: number // 主键ID
  name: string // 不良品项名称，如：划伤、变形、尺寸超差
  remark: string // 备注
}

// 不良品项 API
export const DefectItemApi = {
  // 查询不良品项分页
  getDefectItemPage: async (params: any) => {
    return await request.get({ url: `/mes/defect-item/page`, params })
  },

  // 查询不良品项详情
  getDefectItem: async (id: number) => {
    return await request.get({ url: `/mes/defect-item/get?id=` + id })
  },

  // 新增不良品项
  createDefectItem: async (data: DefectItemVO) => {
    return await request.post({ url: `/mes/defect-item/create`, data })
  },

  // 修改不良品项
  updateDefectItem: async (data: DefectItemVO) => {
    return await request.put({ url: `/mes/defect-item/update`, data })
  },

  // 删除不良品项
  deleteDefectItem: async (id: number) => {
    return await request.delete({ url: `/mes/defect-item/delete?id=` + id })
  },

  // 导出不良品项 Excel
  exportDefectItem: async (params) => {
    return await request.download({ url: `/mes/defect-item/export-excel`, params })
  }
}