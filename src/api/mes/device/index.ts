import request from '@/config/axios'

/** 设备档案 */
export interface MesDeviceVO {
  id: number
  name?: string
  code?: string
  deviceType?: number
  protocolType?: string
  ipAddress?: string
  port?: number
  slaveId?: number
  hslBridgeUrl?: string
  connectTimeout?: number
  readInterval?: number
  procedureId?: number
  workshop?: string
  status?: number
  onlineStatus?: number
  lastOnlineTime?: string
  remark?: string
  createTime?: string
}

export const MesDeviceApi = {
  getDevicePage: async (params: any) => {
    return await request.get({ url: `/mes/device/page`, params })
  },
  getDevice: async (id: number) => {
    return await request.get({ url: `/mes/device/get?id=` + id })
  },
  /** 探测设备连通性 */
  pingDevice: async (id: number) => {
    return await request.get({ url: `/mes/device/ping?id=` + id })
  }
}

/** 产量看板行 */
export interface DeviceOutputBoardVO {
  deviceId?: number
  deviceName?: string
  deviceCode?: string
  workDate?: string
  procedureId?: number
  procedureName?: string
  workOrderNo?: string
  productName?: string
  planQty?: number
  actualQty?: number
  progressPercent?: number
  shiftActualQty?: number
  onlineStatus?: number
}

export const DeviceOutputDashboardApi = {
  getBoard: async (params?: { workDate?: string }) => {
    return await request.get({ url: `/mes/device/dashboard/board`, params })
  }
}

/** 采集点 */
export interface MesDevicePointVO {
  id?: number
  deviceId?: number
  pointName?: string
  pointCode?: string
  address?: string
  dataType?: string
  pointRole?: number
  enabled?: boolean
  remark?: string
  createTime?: string
}

export const MesDevicePointApi = {
  getPointPage: async (params: any) => {
    return await request.get({ url: `/mes/device/point/page`, params })
  },
  getPoint: async (id: number) => {
    return await request.get({ url: `/mes/device/point/get?id=` + id })
  },
  createPoint: async (data: any) => {
    return await request.post({ url: `/mes/device/point/create`, data })
  },
  updatePoint: async (data: any) => {
    return await request.put({ url: `/mes/device/point/update`, data })
  },
  deletePoint: async (id: number) => {
    return await request.delete({ url: `/mes/device/point/delete?id=` + id })
  }
}

/** 班次工序 */
export const MesDeviceShiftApi = {
  getShiftPage: async (params: any) => {
    return await request.get({ url: `/mes/device/shift/page`, params })
  },
  getShift: async (id: number) => {
    return await request.get({ url: `/mes/device/shift/get?id=` + id })
  },
  startShift: async (data: any) => {
    return await request.post({ url: `/mes/device/shift/start`, data })
  },
  endShift: async (data: any) => {
    return await request.put({ url: `/mes/device/shift/end`, data })
  },
  refreshDaily: async (params: { deviceId: number; workDate: string; procedureId: number }) => {
    return await request.post({ url: `/mes/device/shift/refresh-daily`, params })
  }
}

/** 采集日志 */
export const MesDeviceCollectLogApi = {
  getCollectLogPage: async (params: any) => {
    return await request.get({ url: `/mes/device/collect-log/page`, params })
  }
}

/** 告警 */
export const MesDeviceAlarmApi = {
  getAlarmPage: async (params: any) => {
    return await request.get({ url: `/mes/device/alarm/page`, params })
  },
  confirmAlarm: async (data: { id: number; confirmRemark?: string }) => {
    return await request.put({ url: `/mes/device/alarm/confirm`, data })
  }
}

/** 手动采集 */
export const MesDeviceCollectApi = {
  runCollect: async (deviceId?: number) => {
    const q = deviceId != null ? `?deviceId=${deviceId}` : ''
    return await request.post({ url: `/mes/device/collect/run${q}` })
  }
}
