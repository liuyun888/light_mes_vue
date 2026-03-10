import request from '@/config/axios'

// 下拉列表
export const selectListApi = {
  
  // 机构下拉
  getOrgSelect: async () => {
    return await request.get({ url: 'backend/related-select/orgSelect' })
  },
  
  // 部门下拉
  getDeptSelect: async (params) => {
    return await request.get({ url: 'backend/related-select/deptSelect', params })
  },
  
  // 渠道品牌下拉
  getChannelBrandSelect: async () => {
    return await request.get({ url: 'backend/related-select/channelBrandSelect' })
  },
  
  // 渠道下拉
  getChannelSelect: async (id) => {
    return await request.get({ url: `backend/related-select/channelSelect/${id}` })
  },
  
  // 保险品牌下拉
  getPolicyBrandSelect: async () => {
    return await request.get({ url: 'backend/related-select/policyBrandSelect' })
  },
  
  // 保险公司下拉
  getPolicyCompanySelect: async (id) => {
    return await request.get({ url: `backend/related-select/policyCompanySelect/${id}` })
  },
  
  // 4S店下拉
  getPurchasePlaceSelect: async () => {
    return await request.get({ url: 'backend/related-select/purchasePlaceSelect' })
  },
  
  // 用户下拉
  getUserSelect: async () => {
    return await request.get({ url: 'backend/related-select/userSelect' })
  },
  
  // 业务员下拉
  getSalesmanSelect: async () => {
    return await request.get({ url: 'backend/related-select/businessUserSelect' })
  },
  
  // 支付渠道下拉
  getPayChannel: async () => {
    return await request.get({ url: 'backend/cx-pay-channel/dropList' })
  },
  
  // 机构下拉
  getorganizationPointsLists: async () => {
    return await request.get({ url: '/hm/organization/getOrgSelect' })
  },  
}
