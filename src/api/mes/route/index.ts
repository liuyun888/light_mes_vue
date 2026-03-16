import request from '@/config/axios'

// 工艺路线 VO
export interface RouteVO {
  id: number // 主键ID
  name: string // 工艺路线名称
  remark: string // 备注
}

// 工艺路线 API
export const RouteApi = {
  // 查询工艺路线分页
  getRoutePage: async (params: any) => {
    return await request.get({ url: `/mes/route/page`, params })
  },

  // 查询工艺路线详情
  getRoute: async (id: number) => {
    return await request.get({ url: `/mes/route/get?id=` + id })
  },

  // 新增工艺路线
  createRoute: async (data: RouteVO) => {
    return await request.post({ url: `/mes/route/create`, data })
  },

  // 修改工艺路线
  updateRoute: async (data: RouteVO) => {
    return await request.put({ url: `/mes/route/update`, data })
  },

  // 删除工艺路线
  deleteRoute: async (id: number) => {
    return await request.delete({ url: `/mes/route/delete?id=` + id })
  },

  // 简单工艺路线列表（用于下拉），这里复用分页接口取一大页
  getSimpleRouteList: async () => {
    const params = { pageNo: 1, pageSize: 1000 }
    const data = await request.get({ url: `/mes/route/page`, params })
    return data.list as RouteVO[]
  },

  // 导出工艺路线 Excel
  exportRoute: async (params) => {
    return await request.download({ url: `/mes/route/export-excel`, params })
  }
}