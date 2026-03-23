import request from '@/config/axios'

export const getProductionStatPage = (params: any) => {
  return request.get({ url: '/mes/report/production-stat/page', params })
}

export const getEmployeePerformancePage = (params: any) => {
  return request.get({ url: '/mes/report/employee-performance/page', params })
}

export const getWageReportPage = (params: any) => {
  return request.get({ url: '/mes/report/wage/page', params })
}

export const getDefectDistribution = (params: any) => {
  return request.get({ url: '/mes/report/defect-distribution', params })
}

export const getProductionRecordPage = (params: any) => {
  return request.get({ url: '/mes/report/production-record/page', params })
}

export const getWipReportPage = (params: any) => {
  return request.get({ url: '/mes/report/wip/page', params })
}
