import request from '@/config/axios'
export interface AuthorizationGenerateVO {
  fileName: string // 授权证书名
  fileUrl: string // 授权证书
  userName: string // 授权人
}

export interface AuthorizationLimitVO {
  id: number // 主键
  mobile: number // 手机号
  name: string // 真实姓名
  sex: string // 性别
  age: string // 年龄
  idCardNumber: number // 身份证号码
  idCardFront: number // 身份证正面
  idCardReverse: number // 身份证反面
  identityType: number // 身份类型
  businessOperation: number // 拟开展业务
  email: number // 电子邮箱
  validityBegin: number // 有效期开始日期
  validityEnd: number // 有效期结束日期
  effectiveStatus: number // 账号生效状态
  businessStatus: number // 账号业务状态
  pendingApproveStatus: number // 待审批状态
  authorizationApproveStatus: number // 授权审批状态
  renewalApproveStatus: number // 续期审批状态
  authorizationCode: number // 授权编码
  authorizationRefuseReason: string // 授权拒绝原因
  renewalRefuseReason: string // 续期拒绝原因
  powerOfAttorney: string // 授权书
  authorizationDeptList: { id: number; name: string }[] // 	授权机构集合
}

export interface AuthorizationApproveVO {
  id: number // 主键
  approveType: number // 审批类型：1-授权，2-续签
  authorizationDeptList: { id: number; name: string }[] // 	授权机构集合
  duration: number // 续约时长
  refuseReason: string // 拒绝原因
}

export interface AuthorizationViolationVO {
  id: number // 主键
  violationLevel: number // 	违规级别
  violationAction: string // 违规行为
  violationDescription: string // 违规描述信息
  cancelAuthorization: boolean // 是否取消授权
}

export interface AuthorizationDateVO {
  id: number // 主键
  authorizationStartTime: string // 违规行为
  authorizationEndTime: string // 违规描述信息
}

export const AuthorizationApi = {
  // 获取授权书
  authorizationGenerate: async (params: any) => {
    return await request.get({
      url: `/member/authorization/generate`,
      // headers: {
      //   'tenant-id':  1
      // },
      params
    })
  },

  // 授权验证
  authorizationCheck: async (params: any) => {
    return await request.get({
      url: `/member/authorization/check-by-code`,
      headers: {
        'tenant-id': 1
      },
      params
    })
  },

  // 获取授权列表
  getAuthorizationLimitPage: async (params: any) => {
    return await request.get({ url: `/member/user/page`, params })
  },
  // 获取授权详情
  getAuthorizatioInfo: async (params: any) => {
    return await request.get({ url: `/member/user/get`, params })
  },
  // 审批通过
  approvePass: async (data: any) => {
    return await request.post({ url: `/member/user/approve-pass`, data })
  },
  // 审批拒绝
  approveRefuse: async (data: any) => {
    return await request.post({ url: `/member/user/approve-refuse`, data })
  },
  // 取消授权
  addViolationLogRefuse: async (data: AuthorizationViolationVO) => {
    return await request.post({ url: `/member/user/add-violation-log`, data })
  },
  // 设置机构
  approveAuthorizationDept: async (data: any) => {
    return await request.post({ url: `/member/user/adjust-authorization-dept`, data })
  },
  //授权日期变更
  adjustAuthorizationDate: async (data: AuthorizationDateVO) => {
    return await request.post({ url: `/member/user/adjust-authorization-date`, data })
  }
}
