import { selectListApi } from '@/api/backend/relatedSelect'

// 获取下拉列表-用户-userList
// export const userLists = await selectListApi.getUserSelect()
export const userLists = ref([])
export const userListsInit = async() => {
  const data = await selectListApi.getUserSelect()
  userLists.value = data
}

// 获取下拉列表-业务员-salesmansLists
export const salesmansLists = ref([])
export const salesmansListsInit = async() => {
  const data = await selectListApi.getSalesmanSelect()
  salesmansLists.value = data
}

// 获取下拉列表-机构-orgLists
// export const orgLists = await selectListApi.getOrgSelect()
export const orgLists = ref([])
export const orgListsInit = async() => {
  const data = await selectListApi.getOrgSelect()
  orgLists.value = data
}

// 获取下拉列表-部门-deptLists
// export const deptLists = await selectListApi.getDeptSelect(params)

// 获取下拉列表数据-保险品牌-policyBrandLists
// export const policyBrandLists = await selectListApi.getPolicyBrandSelect()
export const policyBrandLists = ref([])
export const policyBrandListsInit = async() => {
  const data = await selectListApi.getPolicyBrandSelect()
  policyBrandLists.value = data
}

// 获取下拉列表数据-保险公司-policyBrandComLists
export const policyBrandComLists = ref([])
export const changePolicyBrand = async(brandId) => { // 根据保险品牌切换保险公司下拉列表
  if (brandId) {
    policyBrandComLists.value = await selectListApi.getPolicyCompanySelect(brandId)
  } else {
    policyBrandComLists.value = []
  }
}

// 获取下拉列表数据-渠道品牌-cxChannelBrandLists
// export const cxChannelBrandLists = await selectListApi.getChannelBrandSelect()
export const cxChannelBrandLists = ref([])
export const cxChannelBrandListsInit = async() => {
  const data = await selectListApi.getChannelBrandSelect()
  cxChannelBrandLists.value = data
}

// 获取下拉列表数据-渠道-cxChannelLists
export const cxChannelLists = ref([])
export const changeChannelBrand = async(brandId) => { // 根据渠道品牌切换渠道下拉列表
  if (brandId) {
    cxChannelLists.value = await selectListApi.getChannelSelect(brandId)
  } else {
    cxChannelLists.value = []
  }
}

// 获取下拉列表数据-4S店-CxPurchaseLists
// export const CxPurchaseLists = await selectListApi.getPurchasePlaceSelect()
export const CxPurchaseLists = ref([])
export const CxPurchaseListsInit = async() => {
  const data = await selectListApi.getPurchasePlaceSelect()
  CxPurchaseLists.value = data
}

// 获取下拉列表数据-支付渠道-payChannelLists
// export const payChannelLists = await selectListApi.getPayChannel()
export const payChannelLists = ref([])
export const payChannelListsInit = async() => {
  const data = await selectListApi.getPayChannel()
  payChannelLists.value = data
}

// 获取下拉列表数据-外部积分-所属机构-organizationPointsLists
export const organizationPointsLists = ref([])
export const organizationPointsListsInit = async() => {
  const data = await selectListApi.getorganizationPointsLists()
  organizationPointsLists.value = data
}
