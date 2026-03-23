import request from '@/config/axios'

export interface DefectDetailVO {
  itemId: number
  itemName?: string
  qty: number
}

export interface RecordSaveVO {
  id?: number
  taskId: number
  userId: number
  goodQty?: number
  defectQty?: number
  defectDetail?: DefectDetailVO[]
  startTime?: string
  endTime?: string
  photos?: string[]
  collectData?: Record<string, any>
  customFields?: Record<string, any>
  remark?: string
}

export interface RecordVO extends RecordSaveVO {
  workOrderId?: number
  procedureId?: number
  procedureName?: string
  userName?: string
  pricingType?: number
  reportQty?: number
  goodQty?: number
  defectQty?: number
  workMinutes?: number
  wageAmount?: number
  status?: number
  approveUserId?: number
  approveTime?: string
  approveRemark?: string
  createTime?: string
  workOrderNo?: string
  productName?: string
  workHoursDisplay?: string
  pricingTypeName?: string
  statusName?: string
  approveUserName?: string
}

export const RecordApi = {
  getRecordPage: async (params: any) => {
    return await request.get({ url: `/mes/record/page`, params })
  },
  getRecordDetail: async (id: number) => {
    return await request.get({ url: `/mes/record/detail?id=` + id })
  },
  createRecord: async (data: RecordSaveVO) => {
    return await request.post({ url: `/mes/record/create`, data })
  },
  updateRecord: async (data: RecordSaveVO) => {
    return await request.put({ url: `/mes/record/update`, data })
  },
  deleteRecord: async (id: number) => {
    return await request.delete({ url: `/mes/record/delete?id=` + id })
  },
  approve: async (id: number, remark?: string) => {
    return await request.post({ url: `/mes/record/approve`, data: { id, remark } })
  },
  reject: async (id: number, remark: string) => {
    return await request.post({ url: `/mes/record/reject`, data: { id, remark } })
  },
  cancelApprove: async (id: number) => {
    return await request.post({ url: `/mes/record/cancel-approve`, params: { id } })
  },
  batchApprove: async (ids: number[]) => {
    return await request.post({ url: `/mes/record/batch-approve`, data: { ids } })
  },
  wagePreview: async (data: RecordSaveVO) => {
    return await request.post({ url: `/mes/record/wage-preview`, data })
  },
  batchImport: async (rows: any[]) => {
    return await request.post({ url: `/mes/record/import`, data: rows })
  },
  exportRecord: async (params) => {
    return await request.download({ url: `/mes/record/export-excel`, params })
  }
}
