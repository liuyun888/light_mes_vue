import request from '@/config/axios'

// 筛选方案（APP端数据可见范围控制） VO
export interface FilterSchemeVO {
  id: number // 主键ID
  name: string // 方案名称
  bizType: number // 业务类型：1工单 2任务 3报工
  scopeType: number // 使用范围：1全部人 2指定生产人员
  scopeUserIds: string // 指定人员ID列表 JSON Array<Long>（scope_type=2时填写）
  conditions: string // 筛选条件 JSON Array<{field,op,value}>
}

// 筛选方案（APP端数据可见范围控制） API
export const FilterSchemeApi = {
  // 查询筛选方案（APP端数据可见范围控制）分页
  getFilterSchemePage: async (params: any) => {
    return await request.get({ url: `/mes/filter-scheme/page`, params })
  },

  // 查询筛选方案（APP端数据可见范围控制）详情
  getFilterScheme: async (id: number) => {
    return await request.get({ url: `/mes/filter-scheme/get?id=` + id })
  },

  // 新增筛选方案（APP端数据可见范围控制）
  createFilterScheme: async (data: FilterSchemeVO) => {
    return await request.post({ url: `/mes/filter-scheme/create`, data })
  },

  // 修改筛选方案（APP端数据可见范围控制）
  updateFilterScheme: async (data: FilterSchemeVO) => {
    return await request.put({ url: `/mes/filter-scheme/update`, data })
  },

  // 删除筛选方案（APP端数据可见范围控制）
  deleteFilterScheme: async (id: number) => {
    return await request.delete({ url: `/mes/filter-scheme/delete?id=` + id })
  },

  // 导出筛选方案（APP端数据可见范围控制） Excel
  exportFilterScheme: async (params) => {
    return await request.download({ url: `/mes/filter-scheme/export-excel`, params })
  }
}