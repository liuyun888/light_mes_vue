import request from '@/config/axios'

export interface BankStatementVO {
  id: number,
  plateNo: string,
  policyNo: string,
  amount: string,
  accountAmount: string,
  billType: string,
  payChannelId: string,
  orgShortname: string,
  billStatus: string,
  accountNumber: string,
  accountStatus: string,
  errorMsg: string,
  batchNo: string,
  createTime: string,
}

export const ImportinApi = {
  // 银行流水对账导入-列表
  getBankState: async (params) => {
    return await request.get({ url: '/backend/cx-bank-water-bill-import/page', params })
  },
  // 银行流水对账导入-导入
  importBankState: async (data) => {
    return await request.upload({ url: `/backend/cx-bank-water-bill-import/import`, data })
  },
  // 银行流水对账导入-重新校验
  recheckBankState: async (data) => {
    return await request.post({ url: `/backend/cx-bank-water-bill-import/recheck`, data })
  },
  // 银行流水对账导入-完成对账
  completeBankState: async (data) => {
    return await request.post({ url: `/backend/cx-bank-water-bill-import/complete`, data })
  },

  // 费用结算导入-导入
  importExpenseSettle: async (data) => {
    return await request.upload({ url: `/backend/cx-cost-policy/importCarPolicy`, data })
  },

  // 费用结算导入-非车险-导入
  importExpenseSettleNon: async (data) => {
    return await request.upload({ url: `/backend/cx-cost-policy/importNormalPolicy`, data })
  },

  // 业务员导入-导入
  importSalesman: async (data) => {
    return await request.upload({ url: `/backend/admin-bankinfo/importSalesman`, data })
  },
}
