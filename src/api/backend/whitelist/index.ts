import request from '@/config/axios'

// ip白名单 VO
export interface WhitelistVO {
  id: number // id
  ip: string // ip
  secretKey: string // 加密后的ip
}

// ip白名单 API
export const WhitelistApi = {
  // 查询ip白名单分页
  getWhitelistPage: async (params: any) => {
    return await request.get({ url: `/backend/whitelist/page`, params })
  },

  // 查询ip白名单详情
  getWhitelist: async (id: number) => {
    return await request.get({ url: `/backend/whitelist/get?id=` + id })
  },

  // 新增ip白名单
  createWhitelist: async (data: WhitelistVO) => {
    return await request.post({ url: `/backend/whitelist/create`, data })
  },

  // 修改ip白名单
  updateWhitelist: async (data: WhitelistVO) => {
    return await request.put({ url: `/backend/whitelist/update`, data })
  },

  // 删除ip白名单
  deleteWhitelist: async (id: number) => {
    return await request.delete({ url: `/backend/whitelist/delete?id=` + id })
  },

  // 导出ip白名单 Excel
  exportWhitelist: async (params) => {
    return await request.download({ url: `/backend/whitelist/export-excel`, params })
  },
}