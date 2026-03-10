import request from '@/config/axios'

export interface DeptVO {
  id?: number
  name: string
  parentId: number
  status: number
  sort: number
  leaderUserId: number
  phone: string
  email: string
  createTime: Date
}

export interface DeptDetailVO {
  id?: number
  name: string
  parentId: number
  parentName: string
  sort: number
  leaderUserId: number
  leaderUserName: string
  phone: string
  email: string
  status: number
  createTime: Date
  aid: number
  orgShortname: string
  orgNum: string
  orgCode: string
  isNotused: number
  orgType: string
  orgAddress: string
  orgArea: string
  orgPath: string
  remainAmount: number
  cardName: string
  cardNumber: string
  bankName: string
  indexTitle: string
  copyright: string
  contactName: string
  contactPhone: string
  beianNumber: string
  orgProvince: string
  orgCity: string
  appSecret: string
  mergePay: boolean
  creditLimit: number
  institutionalBalance: number
  isReturn: number
  creditTerm: number
  creditAmount: number
  profitPoints: string
  alertPercentage: number
  creditBalance: number
  enableCreditBalance: string
  businessTypeId: number
  monthlyLimitStatus: string
  monthlyLimitAmount: number
  parentOrgId: number
  parentOrgName: string
}

// 查询部门（支付渠道未下发)列表
export const queryAssignOrgList = (payChannelId: number) => {
  return request.get({ url: '/backend/cx-pay-channel/queryAssignOrg',
    params: { payChannelId }})
}

// 查询机构（精简)列表
export const getSimpleDeptList = async (): Promise<DeptVO[]> => {
  return await request.get({ url: '/system/dept/simple-list' })
}

// 查询当前登陆人部门列表
export const getDropList = async (): Promise<DeptVO[]> => {
  return await request.get({ url: '/system/dept/drop-list' })
}

// 查询部门（精简)列表
export const getSimpleDept2List = async (id: number): Promise<DeptVO[]> => {
  return await request.get({ url: `/backend/related-select/deptSelect?parentId=${id}` })
}

// 查询部门列表
export const getDeptPage = async (params: PageParam) => {
  return await request.get({ url: '/system/dept/list', params })
}

// 查询部门详情
export const getDept = async (id: number) => {
  return await request.get({ url: '/system/dept/get?id=' + id })
}

// 查询登录用户部门
export const getUserDept = async () => {
  return await request.get({ url: '/system/dept/get-user'})
}

// 新增机构
export const createDept = async (data) => {
  return await request.post({ url: '/system/dept/create', data })
}

// 修改机构
export const updateDept = async (data) => {
  return await request.put({ url: '/system/dept/update', data })
}

// 修改机构状态
export const updateStatusDept = async (data) => {
  return await request.put({ url: `/system/dept/update-status?id=${data.id}&status=${data.status}` })
}

// 删除部门
export const deleteDept = async (id: number) => {
  return await request.delete({ url: '/system/dept/delete?id=' + id })
}

// 新增部门
export const createDivision = async (data) => {
  return await request.post({ url: '/system/dept/createDept', data })
}

// 修改部门
export const updateDivision = async (data) => {
  return await request.post({ url: '/system/dept/updateDept', data })
}

// 查询支付清单详情
export const getPaymode = async (id: number) => {
  return await request.get({ url: `/backend/cx-org-paymode/get?id=${id}` })
}

// 新增支付清单
export const addPaymode = async (data) => {
  return await request.post({ url: '/backend/cx-org-paymode/create', data })
}

// 更新支付清单
export const updatePaymode = async (data) => {
  return await request.put({ url: '/backend/cx-org-paymode/update', data })
}
// 获得部门月度限额-all
export const getdeptLimit = async () => {
  return await request.get({ url: '/system/dept/get-month-limit' })
}

// 获得部门月度限额-all
export const updatedeptLimit = async (params) => {
  return await request.get({ url: '/system/dept/set-month-limit', params })
}

// 获得部门月度限额
export const getdeptLimitId = async (id) => {
  return await request.get({ url: `/system/dept/new-get-month-limit?id=${id}` })
}

// 更新部门月度限额
export const updatedeptLimitId = async (data) => {
  return await request.post({ url: '/system/dept/new-set-month-limit', data })
}

// 返还余额给二级机构
export const returnCreditBalance = async (id: number) => {
  return await request.post({ url: `/system/dept/repaymentToSecondOrganization?id=${id}` })
}

// 获得部门业务员
export const getSalesman = async (params) => {
  return await request.get({ url: `/system/user/getSalesman`, params })
}

// 添加部门业务员
export const addSalesman = async (data) => {
  return await request.post({ url: '/system/user/addSalesman', data })
}

// 更新部门业务员
export const updateSalesman = async (data) => {
  return await request.post({ url: '/system/user/updateSalesman', data })
}

// 删除部门业务员
export const deleteSalesman = async (id) => {
  return await request.delete({ url: '/system/user/removeSalesman?id='+id })
}