import request from '@/config/axios'

// 自定义事件规则（自动化触发配置） VO
export interface CustomEventVO {
  id: number // 主键ID
  name: string // 事件规则名称
  status: number // 状态：0停用 1启用
  triggerForm: string // 触发表单类型：task / record
  triggerCondition: string // 触发条件 JSON Array，如：[{field,op,value}]
  execForm: string // 执行表单类型：task / work_order
  execAction: string // 执行动作：start_task / finish_task / finish_work_order
  execFilter: string // 执行过滤：current_order / next_procedure
  sort: number // 规则排序（数字小优先）
}

// 自定义事件规则（自动化触发配置） API
export const CustomEventApi = {
  // 查询自定义事件规则（自动化触发配置）分页
  getCustomEventPage: async (params: any) => {
    return await request.get({ url: `/mes/custom-event/page`, params })
  },

  // 查询自定义事件规则（自动化触发配置）详情
  getCustomEvent: async (id: number) => {
    return await request.get({ url: `/mes/custom-event/get?id=` + id })
  },

  // 新增自定义事件规则（自动化触发配置）
  createCustomEvent: async (data: CustomEventVO) => {
    return await request.post({ url: `/mes/custom-event/create`, data })
  },

  // 修改自定义事件规则（自动化触发配置）
  updateCustomEvent: async (data: CustomEventVO) => {
    return await request.put({ url: `/mes/custom-event/update`, data })
  },

  // 删除自定义事件规则（自动化触发配置）
  deleteCustomEvent: async (id: number) => {
    return await request.delete({ url: `/mes/custom-event/delete?id=` + id })
  },

  // 导出自定义事件规则（自动化触发配置） Excel
  exportCustomEvent: async (params) => {
    return await request.download({ url: `/mes/custom-event/export-excel`, params })
  }
}