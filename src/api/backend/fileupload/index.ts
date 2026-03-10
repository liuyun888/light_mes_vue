import request from '@/config/axios'

// 文件上传- API
export const fileUploadApi = {

  // 文件上传-分组列表
  getFileGroup: async (params) => {
    return await request.get({ url: `/backend/admin-upload-group/page`, params })
  },
  // 文件上传-创建分组
  addFileGroup: async (data) => {
    return await request.post({ url: `/backend/admin-upload-group/create`, data })
  },
  // 文件上传-更新分组
  updateFileGroup: async (data) => {
    return await request.put({ url: `/backend/admin-upload-group/update`, data })
  },
  // 文件上传-删除分组
  deleteFileGroup: async (id: number) => {
    return await request.delete({ url: `/backend/admin-upload-group/delete/?id=${id}` })
  },

  // 文件分组-移动图片到分组
  removeToFileGroup: async (data) => {
    return await request.post({ url: `/backend/admin-upload/move`, data })
  },

  // 文件上传-上传
  updateFile: async (data) => {
    return await request.upload({ url: `/backend/admin-upload/upload`, data })
  },
  // 文件上传-删除文件
  deleteFile: async (data) => {
    return await request.delete({ url: `/backend/admin-upload/delete/?ids=${data}` })
  },

  // 文件分组-图片列表
  getGroupFile: async (params) => {
    return await request.get({ url: `/backend/admin-upload/browser`, params })
  },

}
