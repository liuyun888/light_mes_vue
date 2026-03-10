import request from '@/config/axios'

// 保服管理员分组 VO
export interface AdminUserGroupVO {
  id: number // id
  aid: number // aid
  bid: number // bid
  sort: number // sort
  name: string // name
  status: boolean // status
  createtime: number // createtime
  remark: string // remark
  authData: string // auth_data
  wxauthData: string // wxauth_data
  noticeAuthData: string // notice_auth_data
  hexiaoAuthData: string // hexiao_auth_data
  mdid: number // mdid
  showtj: boolean // showtj
  buttonAuthData: string // 按钮审核权限
  pwdComplex: number // 是否开启复杂密码0否1是
  dataEncrypt: number // 是否开启数据加密
}

// 保服管理员分组 API
export const AdminUserGroupApi = {
  // 查询保服管理员分组分页
  getAdminUserGroupPage: async (params: any) => {
    return await request.get({ url: `/backend/admin-user-group/page`, params })
  },

  // 查询保服管理员分组详情
  getAdminUserGroup: async (id: number) => {
    return await request.get({ url: `/backend/admin-user-group/get?id=` + id })
  },

  // 新增保服管理员分组
  createAdminUserGroup: async (data: AdminUserGroupVO) => {
    return await request.post({ url: `/backend/admin-user-group/create`, data })
  },

  // 修改保服管理员分组
  updateAdminUserGroup: async (data: AdminUserGroupVO) => {
    return await request.put({ url: `/backend/admin-user-group/update`, data })
  },

  // 删除保服管理员分组
  deleteAdminUserGroup: async (id: number) => {
    return await request.delete({ url: `/backend/admin-user-group/delete?id=` + id })
  },

  // 导出保服管理员分组 Excel
  exportAdminUserGroup: async (params) => {
    return await request.download({ url: `/backend/admin-user-group/export-excel`, params })
  },
}