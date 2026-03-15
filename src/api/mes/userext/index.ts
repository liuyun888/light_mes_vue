import request from '@/config/axios'

// MES用户扩展信息（虚拟用户/权限覆盖） VO
export interface UserExtVO {
  id: number // 主键ID
  userId: number // 关联 system_user.id
  isVirtual: boolean // 是否虚拟用户：0否 1是（虚拟用户不可登录）
  appPermissions: string // 小程序端权限JSON Array<String>（覆盖角色权限）
  webPermissions: string // Web端权限JSON Array<String>（覆盖角色权限）
}

// MES用户扩展信息（虚拟用户/权限覆盖） API
export const UserExtApi = {
  // 查询MES用户扩展信息（虚拟用户/权限覆盖）分页
  getUserExtPage: async (params: any) => {
    return await request.get({ url: `/mes/user-ext/page`, params })
  },

  // 查询MES用户扩展信息（虚拟用户/权限覆盖）详情
  getUserExt: async (id: number) => {
    return await request.get({ url: `/mes/user-ext/get?id=` + id })
  },

  // 新增MES用户扩展信息（虚拟用户/权限覆盖）
  createUserExt: async (data: UserExtVO) => {
    return await request.post({ url: `/mes/user-ext/create`, data })
  },

  // 修改MES用户扩展信息（虚拟用户/权限覆盖）
  updateUserExt: async (data: UserExtVO) => {
    return await request.put({ url: `/mes/user-ext/update`, data })
  },

  // 删除MES用户扩展信息（虚拟用户/权限覆盖）
  deleteUserExt: async (id: number) => {
    return await request.delete({ url: `/mes/user-ext/delete?id=` + id })
  },

  // 导出MES用户扩展信息（虚拟用户/权限覆盖） Excel
  exportUserExt: async (params) => {
    return await request.download({ url: `/mes/user-ext/export-excel`, params })
  }
}