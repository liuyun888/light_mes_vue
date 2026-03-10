import request from '@/config/axios'

// 系统用户银行卡管理 VO
export interface AdminBankinfoVO {
  id: number // ID
  aid: number // aid
  adminId: number // 主键id
  name: string // 姓名
  mobileNumber: string // 手机号
  idCard: string // 身份证号
  cardNumber: string // 银行卡号
  bankName: string // 开户行
  amount: number // 结佣额度
  isDefault: string // 是否默认
  isNotused: string // 是否停用
  orgId: number // 机构id
}

// 系统用户银行卡管理 API
export const AdminBankinfoApi = {
  // 查询系统用户银行卡管理分页
  getAdminBankinfoPage: async (params: any) => {
    return await request.get({ url: `/backend/admin-bankinfo/page`, params })
  },

  // 查询系统用户银行卡管理详情
  getAdminBankinfo: async (id: number) => {
    return await request.get({ url: `/backend/admin-bankinfo/get?id=` + id })
  },

  // 新增系统用户银行卡管理
  createAdminBankinfo: async (data: AdminBankinfoVO) => {
    return await request.post({ url: `/backend/admin-bankinfo/create`, data })
  },

  // 修改系统用户银行卡管理
  updateAdminBankinfo: async (data: AdminBankinfoVO) => {
    return await request.put({ url: `/backend/admin-bankinfo/update`, data })
  },

  // 删除系统用户银行卡管理
  deleteAdminBankinfo: async (id: number) => {
    return await request.delete({ url: `/backend/admin-bankinfo/delete?id=` + id })
  },

  // 导出系统用户银行卡管理 Excel
  exportAdminBankinfo: async (params) => {
    return await request.download({ url: `/backend/admin-bankinfo/export-excel`, params })
  },
}