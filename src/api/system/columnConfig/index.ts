import request from '@/config/axios'

export interface ColumnConfigVO {
  id: number
  name: string
  contactName: string
  contactMobile: string
  status: number
  domain: string
  packageId: number
  username: string
  password: string
  expireTime: Date
  accountCount: number
  createTime: Date
}

export interface ColumnConfigPageReqVO extends PageParam {
  name?: string
  contactName?: string
  contactMobile?: string
  status?: number
  createTime?: Date[]
}

export interface ColumnConfigExportReqVO {
  name?: string
  contactName?: string
  contactMobile?: string
  status?: number
  createTime?: Date[]
}

// 查询角色配置列表
export const getColumnConfigPage = (params: ColumnConfigPageReqVO) => {
  return request.get({ url: '/system/role-page-config/page', params })
}

// 查询角色配置详情
export const getColumnConfig = (id: number) => {
  return request.get({ url: '/system/role-page-config/get?id=' + id })
}

// 根据角色和路由获取页面配置
export const getColumnConfigByrole = (params) => {
  return request.get({ url: '/system/role-page-config/get-by-role-and-route', params })
}

// 新增角色配置
export const createColumnConfig = (data: ColumnConfigVO) => {
  return request.post({ url: '/system/role-page-config/save-or-update', data })
}

// 修改角色配置
export const updateColumnConfig = (data: ColumnConfigVO) => {
  return request.post({ url: '/system/role-page-config/save-or-update', data })
}

// 删除角色配置
export const deleteColumnConfig = (id: number) => {
  return request.delete({ url: '/system/role-page-config/delete?id=' + id })
}

// 导出角色配置
export const exportColumnConfig = (params: ColumnConfigExportReqVO) => {
  return request.download({ url: '/system/role-page-config/export-excel', params })
}
