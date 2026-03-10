import request from '@/config/axios'

// 消息通知 VO
export interface AdminNoticeVO {
  id: number // 主键
  aid: number // aid
  bid: number // bid
  uid: number // uid
  title: string // 标题
  content: string // 内容
  createtime: number // 创建时间
  isread: boolean // 是否已读
  readtime: number // 读取时间
  type: boolean // 0系统发送 1总后台发送 2管理员发送
  orgId: number // org_id
  createAdmin: number // 录入人
  policyNo: string // 保单号
}

// 消息通知 API
export const AdminNoticeApi = {
  // 查询消息通知分页
  getAdminNoticePage: async (params: any) => {
    return await request.get({ url: `/backend/admin-notice/page`, params })
  },

  // 查询消息通知详情
  getAdminNotice: async (id: number) => {
    return await request.get({ url: `/backend/admin-notice/get?id=` + id })
  },

  // 新增消息通知
  createAdminNotice: async (data: AdminNoticeVO) => {
    return await request.post({ url: `/backend/admin-notice/create`, data })
  },

  // 修改消息通知
  updateAdminNotice: async (data: AdminNoticeVO) => {
    return await request.put({ url: `/backend/admin-notice/update`, data })
  },

  // 删除消息通知
  deleteAdminNotice: async (id: number) => {
    return await request.delete({ url: `/backend/admin-notice/delete?id=` + id })
  },

  // 批量删除消息通知
  batchDeleteAdminNotice: async (ids: string) => {
    return await request.delete({ url: `/backend/admin-notice/delete-all?ids=` + ids })
  },

  // 导出消息通知 Excel
  exportAdminNotice: async (params) => {
    return await request.download({ url: `/backend/admin-notice/export-excel`, params })
  },

  // 标记所有站内信为已读
  updateAllNotifyMessageRead: async () => {
    return await request.put({ url: '/backend/admin-notice/update-all' })
  }
}
