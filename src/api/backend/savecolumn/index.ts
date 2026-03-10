import request from '@/config/axios'

// 调整列 API
export const ColumnApi = {
  // 查询列
  getColumn: async (params) => {
    return await request.get({ url: `backend/display-columns/get-display-columns`, params })
  },

  // 保存列
  saveColumn: async (data) => {
    return await request.post({ url: `backend/display-columns/save`, data })
  },
}
