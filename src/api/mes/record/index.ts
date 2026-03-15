import request from '@/config/axios'

// 报工记录 VO
export interface RecordVO {
  id: number // 主键ID
  taskId: number // 任务ID，关联 mes_task.id
  workOrderId: number // 工单ID（冗余，加速查询）
  procedureId: number // 工序ID（冗余）
  procedureName: string // 工序名称（快照）
  userId: number // 报工人用户ID
  userName: string // 报工人姓名（快照）
  pricingType: number // 计价方式：1计件 2计时 3混合
  reportQty: number // 原始报工数（工人填写，配比换算前）
  goodQty: number // 良品数（= report_qty × report_ratio）
  defectQty: number // 不良品数
  defectDetail: string // 不良品明细 JSON Array<{itemId,itemName,qty}>
  startTime: Date // 报工开始时间（计时工序必填）
  endTime: Date // 报工结束时间（计时工序必填）
  workMinutes: number // 实际工作时长（分钟，由开始/结束时间自动计算）
  wageAmount: number // 计算所得工资（元）
  photos: string // 报工照片OSS URL列表 JSON Array<String>（最多10张）
  collectData: string // 采集数据 JSON Map<String,Object>（工序配置的采集字段值）
  customFields: string // 自定义字段 JSON Map<String,Object>
  status: number // 审批状态：0待审批 1已通过 2已驳回
  approveUserId: number // 审批人用户ID
  approveTime: Date // 审批时间
  approveRemark: string // 审批备注（驳回原因）
  remark: string // 报工备注
}

// 报工记录 API
export const RecordApi = {
  // 查询报工记录分页
  getRecordPage: async (params: any) => {
    return await request.get({ url: `/mes/record/page`, params })
  },

  // 查询报工记录详情
  getRecord: async (id: number) => {
    return await request.get({ url: `/mes/record/get?id=` + id })
  },

  // 新增报工记录
  createRecord: async (data: RecordVO) => {
    return await request.post({ url: `/mes/record/create`, data })
  },

  // 修改报工记录
  updateRecord: async (data: RecordVO) => {
    return await request.put({ url: `/mes/record/update`, data })
  },

  // 删除报工记录
  deleteRecord: async (id: number) => {
    return await request.delete({ url: `/mes/record/delete?id=` + id })
  },

  // 导出报工记录 Excel
  exportRecord: async (params) => {
    return await request.download({ url: `/mes/record/export-excel`, params })
  }
}