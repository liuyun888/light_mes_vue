import request from '@/config/axios'

// 工序任务（工单下每道工序对应一条记录） VO
export interface TaskVO {
  id: number // 主键ID
  workOrderId: number // 工单ID，关联 mes_work_order.id
  procedureId: number // 工序ID，关联 mes_procedure.id
  procedureName: string // 工序名称（快照，创建时固化）
  seq: number // 工序顺序，从1开始
  status: number // 任务状态：0未开始 1执行中 2已结束
  pricingType: number // 计价方式（冗余自工序）：1计件 2计时 3混合
  planQty: number // 计划数量（继承自工艺路线或工单）
  goodQty: number // 累计良品数（报工汇总）
  defectQty: number // 累计不良品数（报工汇总）
  reportRatio: number // 报工数配比（继承自工序）
  assigneeIds: string // 分配人员ID列表 JSON Array<Long>
  planStart: Date // 计划开始时间
  planEnd: Date // 计划结束时间
}

// 工序任务（工单下每道工序对应一条记录） API
export const TaskApi = {
  // 查询工序任务（工单下每道工序对应一条记录）分页
  getTaskPage: async (params: any) => {
    return await request.get({ url: `/mes/task/page`, params })
  },

  // 查询工序任务（工单下每道工序对应一条记录）详情
  getTask: async (id: number) => {
    return await request.get({ url: `/mes/task/get?id=` + id })
  },

  // 新增工序任务（工单下每道工序对应一条记录）
  createTask: async (data: TaskVO) => {
    return await request.post({ url: `/mes/task/create`, data })
  },

  // 修改工序任务（工单下每道工序对应一条记录）
  updateTask: async (data: TaskVO) => {
    return await request.put({ url: `/mes/task/update`, data })
  },

  // 删除工序任务（工单下每道工序对应一条记录）
  deleteTask: async (id: number) => {
    return await request.delete({ url: `/mes/task/delete?id=` + id })
  },

  // 导出工序任务（工单下每道工序对应一条记录） Excel
  exportTask: async (params) => {
    return await request.download({ url: `/mes/task/export-excel`, params })
  }
}