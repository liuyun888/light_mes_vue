import request from '@/config/axios'

// 积分 VO
export interface BankWaterBillVO {
  id: number // ID
  serial: string // 对方流水号
  policyNo: string // 保单号
  orgId: number // 所属机构
  orgName: string // 所属机构名称
  exchangePayee: string // 姓名
  exchangePhone: string // 用户身份标识
  idCard: string // 用户证件识别码
  plateNo: string // 车牌号
  exchangeCardNumber: string // 银行卡号
  source: number // 数据来源
  exchangeBank: string // 开户行
  premium: number // 保单积分
  policyScore: number // 保险积分(净)
  policyExtraScore: number // 后补积分(净)
  settleAmount: number // 合计积分
  signingDate: string // 上传清单时间
  feeClaimStatus: string // 认领状态
  billTime: string // 到账时间
  claimTime: string // 认领时间
  createTime: string // 录入时间
  adminId: number // 录入人
  adminName: string // 录入人姓名
}

export const ImportinApi = {
  // 待认领积分导入-导入
  importPoints: async (data) => {
    return await request.upload({ url: `/backend/cx-fee-claim/importFeeClaim`, data })
  }
}

export const BankWaterBillApi = {
  // 查询积分认领分页
  getWaterBillPage: async (params) => {
    return await request.get({ url: `/backend/cx-fee-claim/page`, params })
  },
  // 跟单总金额
  getAmountWaterBill: async (params) => {
    return await request.get({ url: `/backend/cx-fee-claim/getSumAmount`, params })
  },
  // 导出积分认领 Excel
  exportWaterBill: async (params) => {
    return await request.download({ url: `/backend/cx-fee-claim/export-excel`, params })
  },
  // 批量删除待认领数据
  batchDeleteUnclaim: async (ids: string) => {
    return await request.post({ url: `/backend/cx-fee-claim/claim-delete?ids=` + ids })
  },
  // 更改支付渠道
  updateChannelWaterBill: async (data) => {
    return await request.post({ url: `/backend/cx-fee-claim/claim-confirm-save`, data })
  }
}
