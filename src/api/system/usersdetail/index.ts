import request from '@/config/axios'

// 保服管理员 VO
export interface UsersDetailVO {
  id: number // id
  aid: number // aid
  bid: number // bid
  un: string // 登录名称
  pwd: string // pwd
  ip: string // ip
  logintime: Date // logintime
  status: boolean // status
  remark: string // remark
  authType: boolean // 1 所有权限 0 选择权限
  authData: string // auth_data
  wxauthData: string // wxauth_data
  noticeAuthData: string // notice_auth_data
  isadmin: boolean // isadmin
  hexiaoAuthData: string // hexiao_auth_data
  mdid: number // mdid
  tmplOrderconfirm: boolean // tmpl_orderconfirm
  tmplOrderpay: boolean // tmpl_orderpay
  tmplOrdershouhuo: boolean // tmpl_ordershouhuo
  tmplOrdertui: boolean // tmpl_ordertui
  tmplRecharge: boolean // tmpl_recharge
  tmplWithdraw: boolean // tmpl_withdraw
  tmplFormsub: boolean // tmpl_formsub
  tmplKehuzixun: boolean // tmpl_kehuzixun
  tmplRestaurantBooking: boolean // tmpl_restaurant_booking
  showtj: boolean // showtj
  mid: number // mid
  randomStr: string // random_str
  tmplUplv: boolean // tmpl_uplv
  groupid: number // groupid
  addid: number // 哪个管理员添加的
  orgId: string // 机构ID
  nickname: string // 昵称
  username: string // 真实姓名
  isNotused: string // 是否停用
  sessionId: string // session_id
  changePassword: boolean // 是否更改过密码0否 1是
  idCard: string // 身份证号
  mobileNumber: string // 手机号
  isLeader: string // 是否是部门组长
  isConfirm: boolean // 是否审核
  confirmAdmin: number // 审核人id
  confirmTime: Date // confirm_time
}

// 保服管理员 API
export const UsersDetailApi = {
  // 查询保服管理员分页
  getUsersDetailPage: async (params: any) => {
    return await request.get({ url: `/system/users-detail/page`, params })
  },

  // 查询保服管理员详情
  getUsersDetail: async (id: number) => {
    return await request.get({ url: `/system/users-detail/get?id=` + id })
  },

  // 新增保服管理员
  createUsersDetail: async (data: UsersDetailVO) => {
    return await request.post({ url: `/system/users-detail/create`, data })
  },

  // 修改保服管理员
  updateUsersDetail: async (data: UsersDetailVO) => {
    return await request.put({ url: `/system/users-detail/update`, data })
  },

  // 删除保服管理员
  deleteUsersDetail: async (id: number) => {
    return await request.delete({ url: `/system/users-detail/delete?id=` + id })
  },

  // 导出保服管理员 Excel
  exportUsersDetail: async (params) => {
    return await request.download({ url: `/system/users-detail/export-excel`, params })
  },
}