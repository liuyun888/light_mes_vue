import request from '@/config/axios'

// 计量单位 VO
export interface UnitVO {
  id: number // 主键ID
  name: string // 单位名称，如：个、件、米、公斤
  remark: string // 备注
}

// 下拉用简要 VO
export interface UnitSimpleVO {
  id: number
  name: string
}

// 计量单位 API
export const UnitApi = {
  // 查询计量单位分页
  getUnitPage: async (params: any) => {
    return await request.get({ url: `/mes/unit/page`, params })
  },

  // 查询计量单位详情
  getUnit: async (id: number) => {
    return await request.get({ url: `/mes/unit/get?id=` + id })
  },

  // 新增计量单位
  createUnit: async (data: UnitVO) => {
    return await request.post({ url: `/mes/unit/create`, data })
  },

  // 修改计量单位
  updateUnit: async (data: UnitVO) => {
    return await request.put({ url: `/mes/unit/update`, data })
  },

  // 删除计量单位
  deleteUnit: async (id: number) => {
    return await request.delete({ url: `/mes/unit/delete?id=` + id })
  },

  // 全量计量单位（下拉）
  getSimpleUnitList: async () => {
    return await request.get({ url: `/mes/unit/list-all-simple` })
  },

  // 导出计量单位 Excel
  exportUnit: async (params) => {
    return await request.download({ url: `/mes/unit/export-excel`, params })
  }
}