import request from '@/config/axios'

// 工艺路线-工序关联（有序） VO
export interface RouteProcedureVO {
  id: number // 主键ID
  routeId: number // 工艺路线ID，关联 mes_route.id
  procedureId: number // 工序ID，关联 mes_procedure.id
  seq: number // 工序顺序，从1开始
  planQty: number // 该工序计划数（覆盖工单默认值，可为空）
  reportRatio: number // 报工数配比（冗余自工序，可被工单任务覆盖）
}

// 工艺路线-工序关联（有序） API
export const RouteProcedureApi = {
  // 查询工艺路线-工序关联（有序）分页
  getRouteProcedurePage: async (params: any) => {
    return await request.get({ url: `/mes/route-procedure/page`, params })
  },

  // 查询工艺路线-工序关联（有序）详情
  getRouteProcedure: async (id: number) => {
    return await request.get({ url: `/mes/route-procedure/get?id=` + id })
  },

  // 新增工艺路线-工序关联（有序）
  createRouteProcedure: async (data: RouteProcedureVO) => {
    return await request.post({ url: `/mes/route-procedure/create`, data })
  },

  // 修改工艺路线-工序关联（有序）
  updateRouteProcedure: async (data: RouteProcedureVO) => {
    return await request.put({ url: `/mes/route-procedure/update`, data })
  },

  // 删除工艺路线-工序关联（有序）
  deleteRouteProcedure: async (id: number) => {
    return await request.delete({ url: `/mes/route-procedure/delete?id=` + id })
  },

  // 导出工艺路线-工序关联（有序） Excel
  exportRouteProcedure: async (params) => {
    return await request.download({ url: `/mes/route-procedure/export-excel`, params })
  }
}